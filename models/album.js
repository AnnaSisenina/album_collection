import mongoose from "mongoose";

const albumSchema = new mongoose.Schema(
  {
    artist: {
      type: String,
      required: [true, "Artist name required"],
      trim: true,
      maxlength: [50, "Maximum length: 50 characters"],
      minlength: [3, "Minimum length: 3 characters"],
    },
    title: {
      type: String,
      required: [true, "Album name required"],
      trim: true,
      maxlength: [50, "Maximum length: 50 characters"],
      minlength: [3, "Minimum length: 3 characters"],
      validate: {
        validator: async function (value) {
          const Album = mongoose.model("Album");
          const checkAlbum = await Album.findOne({
            artist: new RegExp(`^${this.artist}$`, "i"),
            title: new RegExp(`^${value}$`, "i"),
            _id: { $ne: this._id },
          });
          return !checkAlbum;
        },
        message: "An album with this artist and title already exists",
      },
    },

    year: {
      type: Number,
      validate: {
        validator: function (v) {
          return v <= new Date().getFullYear() && v > 1900;
        },
        message:
          "The album must be released no earlier than 1900 and no later than current year",
      },
      required: [true, "Release year required"],
    },
    genre: {
      type: String,
      enum: {
        values: [
          "Rock",
          "Pop",
          "Hip-Hop",
          "Rap",
          "Jazz",
          "Jazz Rock",
          "Classical",
          "Electronic",
          "EDM",
          "House",
          "Techno",
          "Trance",
          "Drum and Bass",
          "Dubstep",
          "R&B",
          "Soul",
          "Funk",
          "Blues",
          "Country",
          "Folk",
          "Indie",
          "Alternative",
          "Grunge",
          "Punk",
          "Metal",
          "Heavy Metal",
          "Hard Rock",
          "Progressive Rock",
          "K-Pop",
          "Latin",
          "Reggaeton",
          "Salsa",
          "Afrobeats",
          "Gospel",
          "Soundtrack",
          "Lo-fi",
          "Ambient",
          "Synthwave",
          "Chillout",
          "Acoustic",
          "Instrumental",
        ],
        message: "{VALUE} not available",
      },
    },
    tracks: {
      type: Number,
      min: [0, "Number of tracks must be greater than 0"],
      max: [100, "Number of tracks must be less than 0"],
    },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  {
    collection: "Albums",
    virtuals: {
      ageInYears: {
        get() {
          return new Date().getFullYear() - this.year;
        },
      },
    },
    toJSON: { virtuals: true },
    methods: {
      isClassic() {
        return this.ageInYears > 25;
      },
    },
    statics: {
      findByGenre(genre) {
        return this.find({ genre: new RegExp(`^${genre}$`, "i") });
      },
    },
  },
);

export default mongoose.model("Album", albumSchema);
