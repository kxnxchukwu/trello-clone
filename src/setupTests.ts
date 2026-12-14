import "@testing-library/jest-dom/vitest";

// jsdom doesn't implement <dialog>'s modal methods. (Server tests run
// without a DOM, so there's nothing to patch there.)
if (typeof HTMLDialogElement !== "undefined") {
  HTMLDialogElement.prototype.showModal ??= function (this: HTMLDialogElement) {
    this.open = true;
  };
  HTMLDialogElement.prototype.close ??= function (this: HTMLDialogElement) {
    this.open = false;
    this.dispatchEvent(new Event("close"));
  };
}
