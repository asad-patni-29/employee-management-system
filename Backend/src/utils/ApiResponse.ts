import { Response } from "express";

interface ApiResponseData {
  success: boolean;
  message?: string;
  data?: any;
}

class ApiResponse {
  static success(
    res: Response,
    data: any = null,
    message = "Success",
    statusCode = 200,
  ): Response {
    const response: ApiResponseData = {
      success: true,
      message,
    };

    if (data !== null) {
      response.data = data;
    }

    return res.status(statusCode).json(response);
  }

  static error(
    res: Response,
    message = "Error occurred",
    statusCode = 500,
    data: any = null,
  ): Response {
    const response: ApiResponseData = {
      success: false,
      message,
    };

    if (data !== null) {
      response.data = data;
    }

    return res.status(statusCode).json(response);
  }

  static created(
    res: Response,
    data: any = null,
    message = "Created successfully",
  ): Response {
    return ApiResponse.success(res, data, message, 201);
  }

  static noContent(res: Response): Response {
    return res.status(204).send();
  }
}

export default ApiResponse;
