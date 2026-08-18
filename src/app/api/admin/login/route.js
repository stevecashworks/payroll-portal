export async function POST(request) {
  try {
    const body = await request.json();

    const { password } = body;

    if (!password) {
      return Response.json(
        {
          success: false,
          message: "Password is required",
        },
        { status: 400 }
      );
    }

    if (password !== process.env.ADMIN_PASSWORD) {
      return Response.json(
        {
          success: false,
          message: "Invalid password",
        },
        { status: 401 }
      );
    }

    return Response.json({
      success: true,
      message: "Login successful",
    });
  } catch (error) {
    console.error("ADMIN LOGIN ERROR:", error);

    return Response.json(
      {
        success: false,
        message: "Login failed",
      },
      { status: 500 }
    );
  }
}