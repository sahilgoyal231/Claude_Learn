/**
 * API Response Utility
 *
 * Provides consistent response format across all API endpoints.
 * Consistent responses make it easier for clients to handle data.
 *
 * Success Response Format:
 * {
 *   success: true,
 *   message: 'Operation successful',
 *   data: { ... },
 *   statusCode: 200
 * }
 *
 * Error Response Format:
 * {
 *   success: false,
 *   message: 'Error message',
 *   error: { ... },
 *   statusCode: 400
 * }
 */

class ApiResponse {
  /**
   * Success response
   *
   * @param {Object} res - Express response object
   * @param {any} data - Response data
   * @param {number} statusCode - HTTP status code
   * @param {string} message - Success message
   */
  static success(res, data, statusCode = 200, message = 'Success') {
    return res.status(statusCode).json({
      success: true,
      message,
      data
    });
  }

  /**
   * Error response
   *
   * @param {Object} res - Express response object
   * @param {string} message - Error message
   * @param {any} error - Error details
   * @param {number} statusCode - HTTP status code
   */
  static error(res, message, error = null, statusCode = 500) {
    return res.status(statusCode).json({
      success: false,
      message,
      error: error || message
    });
  }

  /**
   * Pagination response
   *
   * @param {Object} res - Express response object
   * @param {Object} paginationResult - Result with docs and pagination info
   * @param {string} message - Success message
   */
  static paginated(res, paginationResult, message = 'Success') {
    return res.status(200).json({
      success: true,
      message,
      data: paginationResult.docs,
      pagination: {
        page: paginationResult.page,
        limit: paginationResult.limit,
        totalDocs: paginationResult.totalDocs,
        totalPages: paginationResult.totalPages,
        hasPrevPage: paginationResult.hasPrevPage,
        hasNextPage: paginationResult.hasNextPage
      }
    });
  }
}

export default ApiResponse;
