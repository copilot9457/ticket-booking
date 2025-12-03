const mongoose = require('mongoose');

const movieSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    genre: {
      type: String,
      default: 'Drama',
    },
    duration: {
      type: String,
      default: '2h 00m',
    },
    language: {
      type: String,
      default: 'English',
    },
    releaseDate: {
      type: Date,
      default: Date.now,
    },
    posterUrl: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
      min: 0,
    },
    reservedSeats: {
      type: [String],
      default: [],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  { timestamps: true }
);

movieSchema.methods.isSeatAvailable = function isSeatAvailable(seats) {
  return seats.every((seat) => !this.reservedSeats.includes(seat));
};

movieSchema.methods.reserveSeats = function reserveSeats(seats) {
  this.reservedSeats = [...new Set([...this.reservedSeats, ...seats])];
  return this.save();
};

module.exports = mongoose.model('Movie', movieSchema);

