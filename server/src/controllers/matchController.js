
import Item from "../models/Item.js";

// Convert text into searchable words
const getWords = (text) => {
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, "")
      .split(/\s+/)
      .filter((word) => word.length > 2)
  );
};

// Calculate text similarity
const calculateSimilarity = (source, candidate) => {
  const sourceWords = getWords(
    `${source.title} ${source.description}`
  );

  const candidateWords = getWords(
    `${candidate.title} ${candidate.description}`
  );

  if (sourceWords.size === 0) return 0;

  let commonWords = 0;

  for (const word of sourceWords) {
    if (candidateWords.has(word)) {
      commonWords++;
    }
  }

  return Math.round(
    (commonWords / sourceWords.size) * 100
  );
};

// FIND POSSIBLE MATCHES
export const findMatches = async (req, res) => {
  try {
    const sourceItem = await Item.findById(req.params.id);

    if (!sourceItem || !sourceItem.isApproved) {
      return res.status(404).json({
        success: false,
        message: "Item not found",
      });
    }

    if (sourceItem.status !== "active") {
      return res.status(400).json({
        success: false,
        message: "Matching is available only for active reports",
      });
    }

    // Search for the opposite report type
    const oppositeType =
      sourceItem.type === "lost" ? "found" : "lost";

    const candidates = await Item.find({
      _id: { $ne: sourceItem._id },
      type: oppositeType,
      category: sourceItem.category,
      status: "active",
      isApproved: true,
      "location.city": {
        $regex: `^${sourceItem.location.city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
        $options: "i",
      },
    })
      .populate("reportedBy", "name profileImage")
      .sort({ createdAt: -1 })
      .limit(100);

    // Calculate match scores
    const matches = candidates
      .map((candidate) => {
        const similarity = calculateSimilarity(
          sourceItem,
          candidate
        );

        return {
          item: candidate,
          similarity,
        };
      })
      .filter((match) => match.similarity >= 20)
      .sort((a, b) => b.similarity - a.similarity)
      .slice(0, 10);

    res.status(200).json({
      success: true,
      message: "Possible matches retrieved successfully",
      sourceItem: sourceItem._id,
      matchCount: matches.length,
      matches,
      disclaimer:
        "These are automated suggestions only. Similarity does not prove ownership.",
    });

  } catch (error) {
    console.error("Matching Error:", error.message);

    res.status(500).json({
      success: false,
      message: "Failed to find possible matches",
    });
  }
};
