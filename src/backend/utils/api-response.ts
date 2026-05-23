import { NextResponse } from 'next/server';

export class ApiResponse {
  /**
   * Send a successful response
   */
  static success<T>(message: string, data?: T, status: number = 200) {
    return NextResponse.json(
      {
        success: true,
        message,
        data: data ?? null,
      },
      { status }
    );
  }

  /**
   * Send an error response
   */
  static error(message: string, status: number = 400, errors?: Record<string, string[]> | null) {
    return NextResponse.json(
      {
        success: false,
        message,
        errors: errors ?? null,
      },
      { status }
    );
  }
}
