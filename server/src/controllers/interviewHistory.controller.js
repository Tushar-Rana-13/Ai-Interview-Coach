
import { getInterviewHistory } from "../services/interview.service.js";

export const getInterviewHistoryController = async (req, res, next) => {
  try {
    const history = await getInterviewHistory(req.user._id);

    return res.status(200).json({
      success: true,
      count: history.length,
      data: history,
    });
  } catch (error) {
    next(error);
  }
};
