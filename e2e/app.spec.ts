import { expect, test } from "@playwright/test";

test("a new person signs up, picks a username, posts and comments", async ({ page }) => {
  const stamp = Date.now().toString(36);
  await page.goto("/signup");
  await page.getByLabel("Name").fill("Test Person");
  await page.getByLabel("Email").fill(`test-${stamp}@example.com`);
  await page.getByLabel("Password").fill("a-good-password");
  await page.getByRole("button", { name: "Create account" }).click();

  // Onboarding step 1: username
  await expect(page).toHaveURL(/\/onboarding/);
  await page.getByLabel("Username").fill(`tester_${stamp}`);
  await expect(page.getByLabel("Available")).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();

  // Step 2: follow suggestions, then the feed
  await expect(page.getByRole("heading", { name: "Follow a few people" })).toBeVisible();
  await page.getByRole("button", { name: "Go to my feed" }).click();
  await expect(page).toHaveURL("http://localhost:5173/");

  // Post with a tag
  const text = `Hello from the e2e test ${stamp} #testing`;
  await page.getByPlaceholder(/What's happening/).fill(text);
  await page.getByRole("button", { name: "Post", exact: true }).click();
  const post = page.getByRole("article", { name: "Post by Test Person" }).first();
  await expect(post).toContainText(`e2e test ${stamp}`);

  // Open it and comment
  await post.getByText(`e2e test ${stamp}`).click({ position: { x: 4, y: 4 } });
  await expect(page).toHaveURL(/\/p\//);
  await page.getByLabel("Add a comment").fill("First comment!");
  await page.getByRole("button", { name: "Comment", exact: true }).click();
  await expect(page.getByRole("region", { name: "Comments" })).toContainText("First comment!");

  // The tag link goes to the tag page
  await page.getByRole("link", { name: "#testing" }).first().click();
  await expect(page).toHaveURL(/\/tag\/testing/);
});

test("the demo account signs in and likes a post", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: /Try the demo account/ }).click();
  await expect(page).toHaveURL("http://localhost:5173/");

  const like = page.getByRole("article").first().getByRole("button", { name: /^(Like|Unlike)$/ });
  const before = await like.getAttribute("aria-label");
  await like.click();
  await expect(like).toHaveAttribute("aria-label", before === "Like" ? "Unlike" : "Like");
  await page.reload();
  await expect(page.getByRole("article").first().getByRole("button", { name: /^(Like|Unlike)$/ })).toHaveAttribute(
    "aria-label",
    before === "Like" ? "Unlike" : "Like",
  );
});

test("signed-out visitors can read but are asked to sign in to like", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("article").first()).toBeVisible();
  await page.getByRole("article").first().getByRole("button", { name: "Like" }).click();
  await expect(page.getByRole("dialog")).toBeVisible();
});
