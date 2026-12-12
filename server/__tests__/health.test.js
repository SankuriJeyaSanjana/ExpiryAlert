
const request = require("supertest");
const app = require("../app");

describe("ExpiryAlert API Health Check", () => {
  test("GET /api/health should return 200 OK", async () => {
    const response = await request(app).get("/api/health");

    expect(response.statusCode).toBe(200);
    expect(response.body).toEqual({
      success: true,
      message: "ExpiryAlert API is running!",
    });
  });

  test("Unknown route should return 404", async () => {
    const response = await request(app).get("/api/unknown");

    expect(response.statusCode).toBe(404);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe(
      "Route not found: GET /api/unknown"
    );
  });

  test("Invalid JSON should return 400", async () => {
    const response = await request(app)
      .post("/api/items")
      .set("Content-Type", "application/json")
      .send('{"itemName": "Milk", invalid}');

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe("Invalid JSON format.");
  });
});
