
import Notification from "../models/Notification.js";
import { getIO } from "../config/socket.js";

export const createNotification = async ({
  recipient,
  title,
  message,
  type = "system",
  relatedItem = null,
}) => {
  const notification = await Notification.create({
    recipient,
    title,
    message,
    type,
    relatedItem,
  });

  // Send instantly to the recipient's private room
  getIO()
    .to(`user:${recipient}`)
    .emit("notification:new", notification);

  return notification;
};
