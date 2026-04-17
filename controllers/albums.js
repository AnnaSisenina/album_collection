import Album from "../models/album.js";
import mongoose from "mongoose";
import { StatusCodes } from "http-status-codes";
import APIError from "../errors/apierror.js";

export async function getAllAlbums(req, res) {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(10, Math.max(1, Number(req.query.limit) || 10));
  const skip = (page - 1) * limit;

  const {
    sort,
    artist,
    title,
    yearMin,
    yearMax,
    genre,
    tracksMin,
    tracksMax,
    fields,
  } = req.query;

  const filter = {};
  if (artist) {
    filter.artist = { $regex: artist, $options: "i" };
  }
  if (title) {
    filter.title = { $regex: title, $options: "i" };
  }
  if (yearMin || yearMax) {
    filter.year = {};
    if (yearMin) {
      filter.year.$gte = Number(yearMin);
    }
    if (yearMax) {
      filter.year.$lte = Number(yearMax);
    }
  }
  if (genre) {
    filter.genre = { $regex: genre, $options: "i" };
  }
  if (tracksMin || tracksMax) {
    filter.tracks = {};
    if (tracksMin) {
      filter.tracks.$gte = Number(tracksMin);
    }
    if (tracksMax) {
      filter.tracks.$lte = Number(tracksMax);
    }
  }

  const checked_fields = fields ? fields.split(",").join(" ") : null;

  const albums = await Album.find(filter)
    .sort(sort || null)
    .select(checked_fields)
    .skip(skip)
    .limit(limit);

  const totalAlbums = await Album.countDocuments(filter);
  const totalPages = Math.ceil(totalAlbums / limit);

  res.status(StatusCodes.OK).json({
    data: albums,
    metadata: {
      total: totalAlbums,
      totalPages,
      currentPage: page,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  });
}

export async function getAlbumById(req, res) {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new APIError("Invalid ID format", StatusCodes.BAD_REQUEST);
  }

  const album = await Album.findById(id);
  if (!album) {
    throw new APIError("Album not found", StatusCodes.NOT_FOUND);
  }

  res.json(album);
}

export async function getAlbumsByGenre(req, res) {
  const { genre } = req.params;
  const albums = await Album.findByGenre(genre);
  res.status(StatusCodes.OK).json(albums);
}

export async function createAlbum(req, res) {
  const album = await Album.create({ ...req.body, user: req.user.id });
  res.status(StatusCodes.CREATED).json({ album });
}

export async function updateAlbum(req, res) {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new APIError("Invalid ID format", StatusCodes.BAD_REQUEST);
  }

  if (!Object.keys(req.body).length) {
    throw new APIError("No fields to update", StatusCodes.BAD_REQUEST);
  }

  const album = await Album.findById(id);

  if (!album) {
    throw new APIError("Album not found", StatusCodes.NOT_FOUND);
  }

  const isAdmin = req.user.role === "admin";
  const isOwner = album.user.toString() === req.user.id;

  if (!isAdmin && !isOwner) {
    throw new APIError("Forbidden: not owner or admin", StatusCodes.FORBIDDEN);
  }

  const updatedAlbum = await Album.findByIdAndUpdate(id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(StatusCodes.OK).json(album);
}

export async function deleteAlbum(req, res) {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw new APIError("Invalid ID format", StatusCodes.BAD_REQUEST);
  }
  
  const album = await Album.findById(id);

  if (!album) {
    throw new APIError("Album not found", StatusCodes.NOT_FOUND);
  }

  const isAdmin = req.user.role === "admin";
  const isOwner = album.user.toString() === req.user.id;

  if (!isAdmin && !isOwner) {
    throw new APIError("Forbidden: not owner or admin", StatusCodes.FORBIDDEN);
  }

  const deletedAlbum = await Album.findByIdAndDelete(id);
  if (!deletedAlbum) {
    throw new APIError("Album not found", StatusCodes.NOT_FOUND);
  }

  return res.status(StatusCodes.OK).json(deletedAlbum);
}
