// Independent CRUD controller for the reviews Firestore collection.
// This file intentionally contains its own CRUD logic; no baseController is required.
const { db } = require("../configuration/firebaseConfig");

const COLLECTION = "reviews";
const PREFIX = "review";
const ID_FIELD = "reviewId";
const collectionRef = () => db.collection(COLLECTION);

function normalize(doc) {
  const data = doc.data();
  return {
    ...data,
    id: doc.id,
    ...(ID_FIELD && !data[ID_FIELD] ? { [ID_FIELD]: doc.id } : {}),
  };
}

async function findDocument(id) {
  const direct = await collectionRef().doc(id).get();
  if (direct.exists) return direct;
  if (ID_FIELD) {
    const result = await collectionRef().where(ID_FIELD, "==", id).limit(1).get();
    if (!result.empty) return result.docs[0];
  }
  return null;
}

async function nextDocumentId() {
  const snapshot = await collectionRef().get();
  const used = new Set(snapshot.docs.map((doc) => doc.id));
  let number = 1;
  while (used.has(`${PREFIX}${number}`)) number += 1;
  return `${PREFIX}${number}`;
}

function validateCreate(body) {
  if (!String(body.movieId || "").trim()) return "movieId is required";
  if (!String(body.reviewerName || "").trim()) return "reviewerName is required";
  if (!String(body.comment || "").trim()) return "comment is required";
  const rating = Number(body.rating);
  if (!Number.isFinite(rating) || rating < 0 || rating > 10) return "rating must be between 0 and 10";
  body.rating = rating;
  body.reviewerName = String(body.reviewerName).trim();
  body.comment = String(body.comment).trim();
  return null;
}
function validateUpdate(body) {
  if (body.movieId !== undefined && !String(body.movieId).trim()) return "movieId cannot be empty";
  if (body.reviewerName !== undefined && !String(body.reviewerName).trim()) return "reviewerName cannot be empty";
  if (body.comment !== undefined && !String(body.comment).trim()) return "comment cannot be empty";
  if (body.rating !== undefined) {
    const rating = Number(body.rating);
    if (!Number.isFinite(rating) || rating < 0 || rating > 10) return "rating must be between 0 and 10";
    body.rating = rating;
  }
  return null;
}

async function getAll(_req, res, next) {
  try {
    const snapshot = await collectionRef().get();
    return res.json(snapshot.docs.map(normalize));
  } catch (error) { return next(error); }
}

async function getById(req, res, next) {
  try {
    const doc = await findDocument(req.params.id);
    if (!doc) return res.status(404).json({ message: `${COLLECTION} record not found` });
    return res.json(normalize(doc));
  } catch (error) { return next(error); }
}

async function create(req, res, next) {
  try {
    const body = { ...(req.body || {}) };
    if (body.userId && body.userId !== req.user.uid) {
      return res.status(403).json({ message: "userId must match the signed-in user" });
    }
    const validationError = validateCreate(body);
    if (validationError) return res.status(400).json({ message: validationError });

    const id = await nextDocumentId();
    body.userId = req.user.uid;
    if (ID_FIELD) body[ID_FIELD] = id;
    delete body.id;

    await collectionRef().doc(id).set(body);
    const created = await collectionRef().doc(id).get();
    return res.status(201).json({
      message: `${COLLECTION} record created successfully`,
      data: normalize(created),
    });
  } catch (error) { return next(error); }
}

async function update(req, res, next) {
  try {
    const existing = await findDocument(req.params.id);
    if (!existing) return res.status(404).json({ message: `${COLLECTION} record not found` });
    if (existing.data().userId !== req.user.uid) {
      return res.status(403).json({ message: `You can only modify your own ${COLLECTION} records` });
    }

    const body = { ...(req.body || {}) };
    delete body.id;
    if (ID_FIELD) delete body[ID_FIELD];
    if (body.userId && body.userId !== req.user.uid) {
      return res.status(403).json({ message: "Document ownership cannot be changed" });
    }
    delete body.userId;

    const validationError = validateUpdate(body, existing.data());
    if (validationError) return res.status(400).json({ message: validationError });

    await existing.ref.set(body, { merge: true });
    const updated = await existing.ref.get();
    return res.json({
      message: `${COLLECTION} record updated successfully`,
      data: normalize(updated),
    });
  } catch (error) { return next(error); }
}

async function remove(req, res, next) {
  try {
    const existing = await findDocument(req.params.id);
    if (!existing) return res.status(404).json({ message: `${COLLECTION} record not found` });
    if (existing.data().userId !== req.user.uid) {
      return res.status(403).json({ message: `You can only delete your own ${COLLECTION} records` });
    }
    await existing.ref.delete();
    return res.json({ message: `${COLLECTION} record deleted successfully`, id: existing.id });
  } catch (error) { return next(error); }
}

module.exports = { getAll, getById, create, update, remove };
