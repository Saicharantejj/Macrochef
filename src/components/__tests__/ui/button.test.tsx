import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Button } from "@/components/ui/button";

describe("<Button>", () => {
  it("renders button text correctly", () => {
    render(<Button>Click me</Button>);

    expect(screen.getByText("Click me")).toBeInTheDocument();
    expect(screen.getByRole("button")).toBeInTheDocument();
  });

  it("applies primary variant styles by default", () => {
    render(<Button>Primary</Button>);

    const button = screen.getByRole("button");
    expect(button.className).toContain("bg-brand-600");
    expect(button.className).toContain("text-white");
  });

  it("applies outline variant styles", () => {
    render(<Button variant="outline">Outline</Button>);

    const button = screen.getByRole("button");
    expect(button.className).toContain("border");
    expect(button.className).toContain("border-gray-300");
  });

  it("applies success variant styles", () => {
    render(<Button variant="success">Success</Button>);

    const button = screen.getByRole("button");
    expect(button.className).toContain("bg-success-600");
  });

  it("applies warning variant styles", () => {
    render(<Button variant="warning">Warning</Button>);

    const button = screen.getByRole("button");
    expect(button.className).toContain("bg-warning-500");
  });

  it("applies ghost variant styles", () => {
    render(<Button variant="ghost">Ghost</Button>);

    const button = screen.getByRole("button");
    expect(button.className).toContain("hover:bg-gray-100");
  });

  it("applies small size styles", () => {
    render(<Button size="sm">Small</Button>);

    const button = screen.getByRole("button");
    expect(button.className).toContain("h-9");
    expect(button.className).toContain("px-3");
    expect(button.className).toContain("text-sm");
  });

  it("applies large size styles", () => {
    render(<Button size="lg">Large</Button>);

    const button = screen.getByRole("button");
    expect(button.className).toContain("h-12");
    expect(button.className).toContain("px-5");
    expect(button.className).toContain("text-base");
  });

  it("calls onClick handler when clicked", async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(<Button onClick={handleClick}>Click</Button>);

    await user.click(screen.getByRole("button"));
    expect(handleClick).toHaveBeenCalledOnce();
  });

  it("disables button when disabled prop is set", async () => {
    const handleClick = vi.fn();
    const user = userEvent.setup();

    render(
      <Button disabled onClick={handleClick}>
        Disabled
      </Button>,
    );

    const button = screen.getByRole("button");
    expect(button).toBeDisabled();
    expect(button.className).toContain("disabled:opacity-60");

    await user.click(button);
    expect(handleClick).not.toHaveBeenCalled();
  });

  it("sets button type correctly", () => {
    render(<Button type="submit">Submit</Button>);

    const button = screen.getByRole("button");
    expect(button).toHaveAttribute("type", "submit");
  });

  it("applies custom className alongside default styles", () => {
    render(<Button className="custom-class">Custom</Button>);

    const button = screen.getByRole("button");
    expect(button.className).toContain("custom-class");
    expect(button.className).toContain("inline-flex"); // default style
  });

  it("renders with children elements", () => {
    render(
      <Button>
        <span data-testid="icon">🚀</span>
        <span>Action</span>
      </Button>,
    );

    expect(screen.getByTestId("icon")).toBeInTheDocument();
    expect(screen.getByText("Action")).toBeInTheDocument();
  });
});
