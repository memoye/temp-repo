import { auth } from "@/auth";
import { Connect } from "@/services/connect";
import { ApiResponse } from "@/types/common";
import { User } from "@/types/connect";
import { Nullable } from "@/types/utils";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _: NextRequest,
  { params }: { params: Promise<{ userId: string }> },
): Promise<NextResponse<ApiResponse<Nullable<User>>>> {
  try {
    const session = await auth();
    const userId = (await params).userId;

    if (!session || !session.user) {
      return NextResponse.json(
        {
          code: 401,
          errors: ["Unauthorized"],
          message: "You must be logged in to access user details",
          payload: null,
        },
        { status: 401 },
      );
    }

    if (!userId) {
      return NextResponse.json(
        {
          code: 400,
          errors: ["Bad Request"],
          message: "Please provide a valid user ID",
          payload: null,
        },
        { status: 400 },
      );
    }

    const usersResponse = await Connect.users.getAll();

    if (!usersResponse.payload) {
      return NextResponse.json(
        {
          message: "Failed to fetch user details",
          code: 500,
          errors: ["Internal Server Error"],
          payload: null,
        },
        { status: 500 },
      );
    }

    const user = usersResponse.payload.find((user: User) => user.userId === userId);

    if (!user) {
      return NextResponse.json(
        {
          code: 404,
          errors: ["Not Found"],
          message: `No user found with ID: ${userId}`,
          payload: null,
        },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        code: 200,
        payload: user,
        message: "User details retrieved successfully",
        errors: null,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching user details:", error);

    return NextResponse.json(
      {
        code: 500,
        errors: ["Internal server error"],
        message: "An unexpected error occurred while fetching user details",
        payload: null,
      },
      { status: 500 },
    );
  }
}
