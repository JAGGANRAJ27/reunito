
import mongoose from "mongoose";

const itemSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Item title is required"],
      trim: true,
      maxlength: 100,
    },

    description: {
      type: String,
      required: [true, "Item description is required"],
      trim: true,
      maxlength: 1000,
    },

    category: {
      type: String,
      required: [true, "Category is required"],
      enum: [
        "Electronics",
        "Documents",
        "Accessories",
        "Clothing",
        "Bags",
        "Books",
        "Pets",
        "Other",
      ],
    },

    type: {
      type: String,
      required: true,
      enum: ["lost", "found"],
    },

    images: [
      {
        url: {
          type: String,
          required: true,
        },
        publicId: {
          type: String,
          default: "",
        },
      },
    ],

    location: {
      address: {
        type: String,
        required: true,
        trim: true,
      },
      city: {
        type: String,
        required: true,
        trim: true,
      },
      state: {
        type: String,
        required: true,
        trim: true,
      },
      coordinates: {
        latitude: Number,
        longitude: Number,
      },
    },

    date: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: ["active", "matched", "returned", "closed"],
      default: "active",
    },

    reportedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    matchedWith: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Item",
      default: null,
    },

    isApproved: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Useful indexes for searching items
itemSchema.index({ type: 1, category: 1, status: 1 });
itemSchema.index({ "location.city": 1 });
itemSchema.index({ createdAt: -1 });

const Item = mongoose.model("Item", itemSchema);

export default Item;
