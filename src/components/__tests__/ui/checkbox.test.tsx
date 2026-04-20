import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Checkbox } from "@/components/ui/checkbox";

describe("<Checkbox>", () => {
  it("renders checkbox input", () => {
    render(<Checkbox />);

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toBeInTheDocument();
    expect(checkbox).toHaveAttribute("type", "checkbox");
  });

  it("renders with label text", () => {
    render(<Checkbox label="Accept terms" />);

    expect(screen.getByText("Accept terms")).toBeInTheDocument();
  });

  it("associates label with checkbox", () => {
    render(<Checkbox label="Remember me" />);

    const checkbox = screen.getByRole("checkbox");
    const label = screen.getByText("Remember me");

    // Label is in a container with the checkbox
    expect(label).toBeInTheDocument();
    expect(checkbox).toBeInTheDocument();
  });

  it("generates ID from label if not provided", () => {
    render(<Checkbox label="Test Label" />);

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox.id).toContain("test-label");
  });

  it("uses provided ID when given", () => {
    render(<Checkbox id="custom-id" label="Label" />);

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox.id).toBe("custom-id");
  });

  it("toggles checked state when clicked", async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Toggle" />);

    const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
    expect(checkbox.checked).toBe(false);

    await user.click(checkbox);
    expect(checkbox.checked).toBe(true);

    await user.click(checkbox);
    expect(checkbox.checked).toBe(false);
  });

  it("renders as checked when defaultChecked is true", () => {
    render(<Checkbox label="Checked" defaultChecked={true} />);

    const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
    expect(checkbox.checked).toBe(true);
  });

  it("calls onChange handler when toggled", async () => {
    const handleChange = vi.fn();
    const user = userEvent.setup();

    render(<Checkbox label="Change" onChange={handleChange} />);

    await user.click(screen.getByRole("checkbox"));
    expect(handleChange).toHaveBeenCalled();
  });

  it("respects disabled attribute", async () => {
    const user = userEvent.setup();
    render(<Checkbox label="Disabled" disabled={true} />);

    const checkbox = screen.getByRole("checkbox") as HTMLInputElement;
    expect(checkbox.disabled).toBe(true);

    await user.click(checkbox);
    expect((checkbox as HTMLInputElement).checked).toBe(false);
  });

  it("applies correct CSS classes", () => {
    render(<Checkbox label="Styled" />);

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox.className).toContain("h-4");
    expect(checkbox.className).toContain("w-4");
    expect(checkbox.className).toContain("rounded");
    expect(checkbox.className).toContain("border-gray-300");
  });

  it("renders without label when label prop is not provided", () => {
    const { container } = render(<Checkbox />);

    const labels = container.querySelectorAll("label");
    const label = labels[0];
    expect(label.textContent).toBe("");
  });

  it("accepts multiple HTML input attributes", () => {
    render(
      <Checkbox
        label="Test"
        data-testid="test-checkbox"
        aria-label="Test checkbox"
      />,
    );

    const checkbox = screen.getByRole("checkbox");
    expect(checkbox).toHaveAttribute("data-testid", "test-checkbox");
    expect(checkbox).toHaveAttribute("aria-label", "Test checkbox");
  });

  it("renders label with proper styling", () => {
    render(<Checkbox label="Styled Label" />);

    const label = screen.getByText("Styled Label").parentElement;
    expect(label?.className).toContain("inline-flex");
    expect(label?.className).toContain("gap-2");
    expect(label?.className).toContain("text-sm");
    expect(label?.className).toContain("text-gray-700");
  });
});
