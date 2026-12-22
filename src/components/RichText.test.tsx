import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { describe, expect, it } from "vitest";
import { RichText } from "./RichText";

const show = (text: string) =>
  render(
    <MemoryRouter>
      <p>
        <RichText text={text} />
      </p>
    </MemoryRouter>,
  );

describe("RichText", () => {
  it("links tags, people and web links", () => {
    show("Shipped #ReactJS with @aisha, notes at https://example.com/post");
    expect(screen.getByRole("link", { name: "#ReactJS" })).toHaveAttribute("href", "/tag/reactjs");
    expect(screen.getByRole("link", { name: "@aisha" })).toHaveAttribute("href", "/u/aisha");
    const web = screen.getByRole("link", { name: "example.com/post" });
    expect(web).toHaveAttribute("href", "https://example.com/post");
    expect(web).toHaveAttribute("rel", expect.stringContaining("noopener"));
  });

  it("keeps HTML as plain text", () => {
    const { container } = show("<img src=x onerror=alert(1)> hi");
    expect(container.querySelector("img")).toBeNull();
    expect(container).toHaveTextContent("<img src=x onerror=alert(1)> hi");
  });
});
