import mongoose from "mongoose";
import supertest from "supertest";
import Album from "../models/album.js";
import User from "../models/user.js";
import testAlbums from "./data.json";
import app from "../app.js";
import { describe, test, beforeEach, afterAll, expect } from "vitest";
import { response } from "express";

const api = supertest(app);

describe("Albums tests", () => {
  let testUser;
  let authCookies;

  beforeEach(async () => {
    await Album.deleteMany({});
    await User.deleteMany({});

    const userResponse = await api
      .post("/auth/register")
      .send({
        name: "test",
        email: "test@test.com",
        password: "123",
        passwordConfirm: "123",
      })
      .expect(201);

    testUser = userResponse.body.user;

    const loginResponse = await api.post("/auth/login").send({
      email: "test@test.com",
      password: "123",
    });

    authCookies = loginResponse.headers["set-cookie"];

    for (const album of testAlbums) {
    await api
      .post("/albums")
      .set('Cookie', authCookies)
      .send(album)
  }
  });
  
//show all albums
  test("albums returned as json", async () => {
    const res = await api
      .get("/albums")
      .expect(200)
      .expect("Content-Type", /application\/json/);

    expect(res.body.data).toHaveLength(testAlbums.length);
  });

//add one album and check that number of all albums in db increased by one
  test("album is added by authorized user", async () => {
    const newAlbum = {
        artist: "test album 3",
        title: "test",
        year: 2026,
        genre: "Pop",
        tracks: 13,
      }
    await api
      .post("/albums")
      .set('Cookie', authCookies)
      .send(newAlbum)
      .expect(201)

    const res = await api.get("/albums")
    expect(res.body.data).toHaveLength(testAlbums.length + 1);

    const addedAlbum = res.body.data.find(album => album.artist === newAlbum.artist && album.title === newAlbum.title)
    expect(addedAlbum.year).toBe(newAlbum.year)
    expect(addedAlbum.genre).toBe(newAlbum.genre)
    expect(addedAlbum.tracks).toBe(newAlbum.tracks)
    expect(addedAlbum.user).toBe(testUser.id)
  });

  //add one album with unauthorised user and check that number of all albums in db didn't change
  test("album is not added by unauthorized user", async () => {
    await api
      .post("/albums")
      .send({
        artist: "test album 3",
        title: "test",
        year: 2026,
        genre: "Pop",
        tracks: 13,
      })
      .expect(401)

    const res = await api.get("/albums")
    expect(res.body.data).toHaveLength(testAlbums.length);
  });

//remove one album and check that number of all albums in db decreased by one
  test("album is removed by authorized user", async () => {
    const getRes = await api.get("/albums")
    const albumId = getRes.body.data[0]._id

    const delRes = await api
      .delete(`/albums/${albumId}?debug=true`)
      .set('Cookie', authCookies)
      .expect(200)

    const res = await api.get("/albums")
    expect(res.body.data).toHaveLength(testAlbums.length - 1);

    await api.get(`/albums/${albumId}`).expect(404)
  });

  afterAll(() => {
    mongoose.connection.close();
  });

  //remove non-existen album and check that number of all albums in db wasn't changed
  test("non-existent album returns 404", async () => {
    const albumId = new mongoose.Types.ObjectId()

    const delRes = await api
      .delete(`/albums/${albumId}?debug=true`)
      .set('Cookie', authCookies)
      .expect(404)

    const res = await api.get("/albums")
    expect(res.body.data).toHaveLength(testAlbums.length);
  });

  afterAll(() => {
    mongoose.connection.close();
  });

  //remove one album by unauthorized user and check that number of all albums in db wasn't changed
  test("album is not removed by unauthorized user", async () => {
    const getRes = await api.get("/albums")
    const albumId = getRes.body.data[0]._id

    const delRes = await api
      .delete(`/albums/${albumId}?debug=true`)
      .expect(401)
  
    const res = await api.get("/albums")
    expect(res.body.data).toHaveLength(testAlbums.length);
  });

  afterAll(() => {
    mongoose.connection.close();
  });
});
