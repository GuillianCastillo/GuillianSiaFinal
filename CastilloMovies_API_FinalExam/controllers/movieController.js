const { db } = require("../configuration/firebaseConfig");

const COLLECTION = "movies";
const movieCollection = () => db.collection(COLLECTION);

const normalizeMovie = (doc) => {
  const data = doc.data();
  return { ...data, id: doc.id, movieId: data.movieId || doc.id };
};

const getAllMovies = async (req, res, next) => {
  try {
    const snapshot = await movieCollection().get();

    let movies = snapshot.docs.map((doc) => {
      const data = doc.data();

      return {
        movieId: data.movieId,
        title: data.title,
        releaseYear: data.releaseYear,
        genreIds: data.genreIds,
        directorId: data.directorId,
        duration: data.duration,
        rating: data.rating,
        receivedOscar: data.receivedOscar,
        id: doc.id
      };
    });

    const {
      movieId,
      title,
      releaseYear,
      genres,
      directorId,
      duration,
      rating,
      receivedOscar,
      id
    } = req.query;

    if (movieId) movies = movies.filter(m => String(m.movieId) === movieId);
    if (title) movies = movies.filter(m => m.title?.toLowerCase().includes(title.toLowerCase()));
    if (releaseYear) movies = movies.filter(m => String(m.releaseYear) === releaseYear);
    if (genres) movies = movies.filter(m => m.genreIds?.includes(genres));
    if (directorId) movies = movies.filter(m => String(m.directorId) === directorId);
    if (duration) movies = movies.filter(m => String(m.duration) === duration);
    if (rating) movies = movies.filter(m => String(m.rating) === rating);
    if (receivedOscar !== undefined) {
      movies = movies.filter(m => String(m.receivedOscar) === receivedOscar);
    }
    if (id) movies = movies.filter(m => m.id === id);

    res.json(movies);
  } catch (error) {
    next(error);
  }
};

const getMovieById = async (req, res, next) => {
  try {
    const direct = await movieCollection().doc(req.params.id).get();
    if (direct.exists) return res.json(normalizeMovie(direct));
    const byField = await movieCollection().where("movieId", "==", req.params.id).limit(1).get();
    if (byField.empty) return res.status(404).json({ message: "Movie not found" });
    return res.json(normalizeMovie(byField.docs[0]));
  } catch (error) { next(error); }
};

const createMovie = async (req, res, next) => {
  try {
    const { title, description, releaseYear, releaseDate, receivedOscar, gotOscar, userId } = req.body || {};
    // The signed-in Firebase UID is authoritative. A supplied userId is optional,
    // but when supplied it must match the verified token.
    if (userId && userId !== req.user.uid) {
      return res.status(403).json({ message: "userId must match the signed-in user" });
    }
    const year = releaseYear ?? releaseDate;
    if (typeof title !== "string" || !title.trim() || !Number.isInteger(Number(year)) || Number(year) < 1888) {
      return res.status(400).json({ message: "title and a valid releaseYear are required" });
    }
    const snapshot = await movieCollection().get();
    const used = new Set(snapshot.docs.map(d => String(d.data().movieId || d.id)));
    let n = 1;
    while (used.has(`movie${n}`)) n++;
    const movieId = `movie${n}`;
    const data = {
      ...req.body,
      userId: req.user.uid,
      movieId,
      title: title.trim(),
      releaseYear: Number(year),
      receivedOscar: Boolean(receivedOscar ?? gotOscar ?? false)
    };
    delete data.id;
    const ref = movieCollection().doc(movieId);
    await ref.set(data);
    return res.status(201).json({ message: "Movie created successfully", movie: { ...data, id: movieId } });
  } catch (error) { next(error); }
};

const updateMovie = async (req, res, next) => {
  try {
    const ref = movieCollection().doc(req.params.id);
    let snap = await ref.get();
    let target = ref;
    if (!snap.exists) {
      const query = await movieCollection().where("movieId", "==", req.params.id).limit(1).get();
      if (query.empty) return res.status(404).json({ message: "Movie not found" });
      target = query.docs[0].ref; snap = query.docs[0];
    }
    if (snap.data().userId !== req.user.uid) return res.status(403).json({ message: "You can only modify your own movies" });
    const body = { ...(req.body || {}) };
    delete body.id; delete body.movieId; delete body.userId;
    if (body.releaseDate !== undefined && body.releaseYear === undefined) body.releaseYear = Number(body.releaseDate);
    if (body.gotOscar !== undefined && body.receivedOscar === undefined) body.receivedOscar = Boolean(body.gotOscar);
    delete body.releaseDate; delete body.gotOscar;
    await target.set(body, { merge: true });
    const updated = await target.get();
    return res.json({ message: "Movie updated successfully", movie: normalizeMovie(updated) });
  } catch (error) { next(error); }
};

const deleteMovie = async (req, res, next) => {
  try {
    const ref = movieCollection().doc(req.params.id);
    let snap = await ref.get();
    let target = ref;
    if (!snap.exists) {
      const query = await movieCollection().where("movieId", "==", req.params.id).limit(1).get();
      if (query.empty) return res.status(404).json({ message: "Movie not found" });
      target = query.docs[0].ref; snap = query.docs[0];
    }
    if (snap.data().userId !== req.user.uid) return res.status(403).json({ message: "You can only delete your own movies" });
    const deleted = normalizeMovie(snap);
    await target.delete();
    return res.json({ message: "Movie deleted successfully", movie: deleted });
  } catch (error) { next(error); }
};

module.exports = { getAllMovies, getMovieById, createMovie, updateMovie, deleteMovie };
