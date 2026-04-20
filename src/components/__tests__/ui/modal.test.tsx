import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Modal } from "@/components/ui/modal";

describe("<Modal>", () => {
  it("renders nothing when open is false", () => {
    const { container } = render(
      <Modal title="Test Modal" open={false} onClose={vi.fn()}>
        <p>Modal content</p>
      </Modal>,
    );

    expect(container.firstChild).toBeNull();
  });

  it("renders modal when open is true", () => {
    render(
      <Modal title="Test Modal" open={true} onClose={vi.fn()}>
        <p>Modal content</p>
      </Modal>,
    );

    expect(screen.getByText("Test Modal")).toBeInTheDocument();
    expect(screen.getByText("Modal content")).toBeInTheDocument();
  });

  it("displays modal title", () => {
    render(
      <Modal title="Sample Title" open={true} onClose={vi.fn()}>
        <p>Content</p>
      </Modal>,
    );

    expect(screen.getByText("Sample Title")).toBeInTheDocument();
  });

  it("renders modal children content", () => {
    render(
      <Modal title="Modal" open={true} onClose={vi.fn()}>
        <div>
          <p>First paragraph</p>
          <p>Second paragraph</p>
        </div>
      </Modal>,
    );

    expect(screen.getByText("First paragraph")).toBeInTheDocument();
    expect(screen.getByText("Second paragraph")).toBeInTheDocument();
  });

  it("calls onClose when close button is clicked", async () => {
    const handleClose = vi.fn();
    const user = userEvent.setup();

    render(
      <Modal title="Modal" open={true} onClose={handleClose}>
        <p>Content</p>
      </Modal>,
    );

    const closeButton = screen.getByLabelText("Close modal");
    await user.click(closeButton);

    expect(handleClose).toHaveBeenCalledOnce();
  });

  it("has close button with proper aria-label", () => {
    render(
      <Modal title="Modal" open={true} onClose={vi.fn()}>
        <p>Content</p>
      </Modal>,
    );

    expect(screen.getByLabelText("Close modal")).toBeInTheDocument();
  });

  it("applies custom className", () => {
    const { container } = render(
      <Modal title="Modal" open={true} onClose={vi.fn()} className="custom-modal">
        <p>Content</p>
      </Modal>,
    );

    const modal = container.querySelector(".custom-modal");
    expect(modal).toBeInTheDocument();
  });

  it("renders with backdrop overlay", () => {
    const { container } = render(
      <Modal title="Modal" open={true} onClose={vi.fn()}>
        <p>Content</p>
      </Modal>,
    );

    const overlay = container.querySelector(".bg-gray-900\\/55");
    expect(overlay).toBeInTheDocument();
  });

  it("toggles visibility when open prop changes", () => {
    const { rerender, container } = render(
      <Modal title="Modal" open={false} onClose={vi.fn()}>
        <p>Content</p>
      </Modal>,
    );

    expect(container.firstChild).toBeNull();

    rerender(
      <Modal title="Modal" open={true} onClose={vi.fn()}>
        <p>Content</p>
      </Modal>,
    );

    expect(screen.getByText("Content")).toBeInTheDocument();
  });

  it("renders modal with complex JSX content", () => {
    render(
      <Modal title="Complex Modal" open={true} onClose={vi.fn()}>
        <div className="space-y-4">
          <input type="text" placeholder="Enter text" />
          <button>Action</button>
        </div>
      </Modal>,
    );

    expect(screen.getByPlaceholderText("Enter text")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Action" })).toBeInTheDocument();
  });

  it("modal has correct z-index and positioning", () => {
    const { container } = render(
      <Modal title="Modal" open={true} onClose={vi.fn()}>
        <p>Content</p>
      </Modal>,
    );

    const wrapper = container.querySelector(".fixed");
    expect(wrapper?.className).toContain("z-50");
    expect(wrapper?.className).toContain("flex");
    expect(wrapper?.className).toContain("items-center");
    expect(wrapper?.className).toContain("justify-center");
  });
});
