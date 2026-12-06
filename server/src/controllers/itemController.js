
import Item from "../models/Item.js";

// CREATE ITEM REPORT
export const createItem = async (req, res) => {
  try {
    const {
      title,
      description,
      category,
      type,
      images,
      location,
      date,
    } = req.body;

    if (
      !title ||
      !description ||
      !category ||
      !type ||
      !location?.address ||
      !location?.city ||
      !location?.state ||
      !date
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all required item details",
      });
    }

    const item = await Item.create({
      title,
      description,
      category,
      type,
      images: images || [],
      location,
      date,
      reportedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: "Item reported successfully",
      item,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to create item report",
      error: error.message,
    });
  }
};

// GET ALL ACTIVE ITEMS
export const getItems = async (req, res) => {
  try {
    const {
      type,
      category,
      city,
      search,
      page = 1,
      limit = 10,
    } = req.query;

    const filter = {
      status: "active",
      isApproved: true,
    };

    if (type) filter.type = type;
    if (category) filter.category = category;

    if (city) {
      filter["location.city"] = {
        $regex: city,
        $options: "i",
      };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { description: { $regex: search, $options: "i" } },
      ];
    }

    const pageNumber = Math.max(1, Number(page) || 1);
    const pageSize = Math.min(50, Math.max(1, Number(limit) || 10));

    const items = await Item.find(filter)
      .populate("reportedBy", "name profileImage")
      .sort({ createdAt: -1 })
      .skip((pageNumber - 1) * pageSize)
      .limit(pageSize);

    const totalItems = await Item.countDocuments(filter);

    res.status(200).json({
      success: true,
      count: items.length,
      totalItems,
      currentPage: pageNumber,
      totalPages: Math.ceil(totalItems / pageSize),
      items,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve items",
    });
  }
};

// GET SINGLE ITEM
export const getItemById = async (req, res) => {
  try {
    const item = await Item.findById(req.params.id)
      .populate("reportedBy", "name profileImage");

    if (!item || !item.isApproved) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    res.status(200).json({
      success: true,
      item,
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid item ID",
    });
  }
};

// GET LOGGED-IN USER'S ITEMS
export const getMyItems = async (req, res) => {
  try {
    const items = await Item.find({
      reportedBy: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: items.length,
      items,
    });

  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Failed to retrieve your reports",
    });
  }
};

// UPDATE OWN ITEM
export const updateItem = async (req, res) => {
  try {
    const item = await Item.findOne({
      _id: req.params.id,
      reportedBy: req.user._id,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found or you are not authorized",
      });
    }

    const allowedFields = [
      "title",
      "description",
      "category",
      "location",
      "date",
      "images",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        item[field] = req.body[field];
      }
    }

    await item.save();

    res.status(200).json({
      success: true,
      message: "Item updated successfully",
      item,
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to update item",
      error: error.message,
    });
  }
};

// DELETE OWN ITEM
export const deleteItem = async (req, res) => {
  try {
    const item = await Item.findOneAndDelete({
      _id: req.params.id,
      reportedBy: req.user._id,
    });

    if (!item) {
      return res.status(404).json({
        success: false,
        message: "Item not found or you are not authorized",
      });
    }

    res.status(200).json({
      success: true,
      message: "Item report deleted successfully",
    });

  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid item ID",
    });
  }
};
