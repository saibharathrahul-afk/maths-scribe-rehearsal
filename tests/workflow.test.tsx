import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import App from "../src/app/App";
import { en } from "../src/content/en";
import { getPack } from "../src/content/locales";
import { getUserMedia, play, tracks } from "./setup";
const user = () => userEvent.setup();
async function record(u: ReturnType<typeof user>, reply = false) {
  await u.click(
    screen.getByRole("button", {
      name: reply ? "Record my reply" : "Record my description",
    }),
  );
  await u.click(await screen.findByRole("button", { name: "Stop recording" }));
  await u.click(
    await screen.findByRole("button", {
      name: reply ? "Send reply back to scribe" : "Ready for my scribe",
    }),
  );
}
async function handoff(u: ReturnType<typeof user>) {
  await u.click(screen.getByRole("button", { name: "Continue in English" }));
  await u.click(
    screen.getByRole("button", { name: "I’m ready for private listening" }),
  );
  expect(screen.getByText(/fraction: numerator sum/)).toBeInTheDocument();
  await record(u);
  expect(screen.queryByText(/fraction: numerator sum/)).not.toBeInTheDocument();
  await u.click(screen.getByRole("button", { name: "I am the scribe" }));
}
async function confirm(u: ReturnType<typeof user>, text: string) {
  await u.type(screen.getByLabelText("Expression", { exact: true }), text);
  await u.click(screen.getByRole("button", { name: "Review my entry" }));
  expect(
    screen.queryByRole("heading", { name: /^Target$/ }),
  ).not.toBeInTheDocument();
  await u.click(screen.getByRole("button", { name: "Confirm and compare" }));
}
describe("English practice round", () => {
  it("uses the selected language for microphone errors after changing language", async () => {
    const u = user();
    render(<App />);
    await u.click(screen.getByRole("button", { name: "Continue in English" }));
    await u.selectOptions(screen.getByRole("combobox", { name: "Language" }), "ta-IN");
    const { copy, en: tamil } = getPack("ta-IN");
    getUserMedia.mockRejectedValueOnce(new DOMException("Denied", "NotAllowedError"));
    await u.click(screen.getByRole("button", { name: copy.record2 + copy.myDescription }));
    expect(await screen.findByRole("alert")).toHaveTextContent(tamil.microphone.NotAllowedError);
  });
  it("confirms a correct entry and exposes target only after submission", async () => {
    const u = user();
    render(<App />);
    await handoff(u);
    expect(
      screen.queryByText(/fraction: numerator sum/),
    ).not.toBeInTheDocument();
    await confirm(u, " ((x + 1)) / (2) ");
    expect(await screen.findByText(en.match)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: /^Target$/ }),
    ).toBeInTheDocument();
  });
  it("explains the exact mismatch, plays its bundled audio, retries cleanly and succeeds", async () => {
    const u = user();
    render(<App />);
    await handoff(u);
    await confirm(u, "x + (1 / 2)");
    expect(await screen.findByText(en.grouping)).toBeInTheDocument();
    await u.click(screen.getByRole("button", { name: /Listen to feedback/ }));
    expect(
      play.mock.instances.some((audio) =>
        (audio as HTMLAudioElement).src.endsWith("/audio/en-IN/grouping.wav"),
      ),
    ).toBe(true);
    const oldRecording = screen.queryByLabelText(
      "Student’s original recording",
    );
    await u.click(
      screen.getByRole("button", { name: "Try the same expression again" }),
    );
    expect(URL.revokeObjectURL).toHaveBeenCalled();
    expect(tracks.stop).toHaveBeenCalled();
    expect(screen.queryByText(en.grouping)).not.toBeInTheDocument();
    expect(oldRecording).toBeNull();
    await u.click(
      screen.getByRole("button", { name: "I’m ready to explore privately" }),
    );
    await record(u);
    await u.click(screen.getByRole("button", { name: "I am the scribe" }));
    expect(screen.getByLabelText("Expression", { exact: true })).toHaveValue(
      "",
    );
    await confirm(u, "(x + 1) / 2");
    expect(await screen.findByText(en.match)).toBeInTheDocument();
  });
  it("keeps the original recording and draft across a separate clarification reply", async () => {
    const u = user();
    render(<App />);
    await handoff(u);
    await u.type(
      screen.getByLabelText("Expression", { exact: true }),
      "x + (1 / 2)",
    );
    const original = screen
      .getByLabelText("Student’s original recording")
      .getAttribute("src");
    await u.click(
      screen.getByRole("button", { name: "Ask for clarification" }),
    );
    await u.type(
      screen.getByLabelText("What would you like the student to clarify?"),
      "Does two divide the whole sum?",
    );
    await u.click(screen.getByRole("button", { name: "Pass to student" }));
    await u.click(screen.getByRole("button", { name: "I am the student" }));
    expect(
      screen.queryByLabelText("Expression", { exact: true }),
    ).not.toBeInTheDocument();
    expect(
      screen.queryByText(/fraction: numerator sum/),
    ).not.toBeInTheDocument();
    await record(u, true);
    await u.click(screen.getByRole("button", { name: "I am the scribe" }));
    expect(screen.getByLabelText("Expression", { exact: true })).toHaveValue(
      "x + (1 / 2)",
    );
    expect(
      screen.getByLabelText("Student’s original recording"),
    ).toHaveAttribute("src", original);
    expect(screen.getByLabelText("Clarification reply 1")).toBeInTheDocument();
    expect(screen.queryByText(en.grouping)).not.toBeInTheDocument();
  });
  it("shows microphone denial and recovers without enabling an empty handoff", async () => {
    const u = user();
    render(<App />);
    await u.click(
      screen.getByRole("button", { name: "Continue in English" }),
    );
    getUserMedia.mockRejectedValueOnce(
      new DOMException("Denied", "NotAllowedError"),
    );
    await u.click(
      screen.getByRole("button", { name: "Record my description" }),
    );
    expect(await screen.findByRole("alert")).toHaveTextContent(
      en.microphone.NotAllowedError,
    );
    expect(
      screen.queryByRole("button", { name: "Ready for my scribe" }),
    ).not.toBeInTheDocument();
    await u.click(screen.getByRole("button", { name: "Try microphone again" }));
    expect(
      await screen.findByRole("button", { name: "Stop recording" }),
    ).toHaveFocus();
  });
  it("cancels a pending microphone request and stops a late stream", async () => {
    let grant!: (stream: unknown) => void;
    getUserMedia.mockImplementationOnce(
      () =>
        new Promise((resolve) => {
          grant = resolve;
        }),
    );
    const u = user();
    render(<App />);
    await u.click(
      screen.getByRole("button", { name: "Continue in English" }),
    );
    await u.click(
      screen.getByRole("button", { name: "Record my description" }),
    );
    await u.click(
      screen.getByRole("button", { name: "Cancel microphone request" }),
    );
    grant({ getTracks: () => [tracks] });
    await waitFor(() => expect(tracks.stop).toHaveBeenCalled());
    expect(
      screen.queryByRole("button", { name: "Stop recording" }),
    ).not.toBeInTheDocument();
  });
  it("stops narration before capture and blocks private listening during recording", async () => {
    const u = user();
    render(<App />);
    await u.click(
      screen.getByRole("button", { name: "Continue in English" }),
    );
    await u.click(
      screen.getByRole("button", { name: "I’m ready for private listening" }),
    );
    await u.click(
      screen.getByRole("button", { name: /Play whole expression/ }),
    );
    await u.click(
      screen.getByRole("button", { name: "Record my description" }),
    );
    expect(window.speechSynthesis.cancel).toHaveBeenCalled();
    expect(
      await screen.findByRole("button", { name: /Play whole expression/ }),
    ).toBeDisabled();
  });
  it("returns edit focus and the insertion position to the scribe field", async () => {
    const u = user();
    render(<App />);
    await handoff(u);
    const field = screen.getByLabelText("Expression", {
      exact: true,
    }) as HTMLTextAreaElement;
    await u.type(field, "(x + 1) / 2");
    field.setSelectionRange(3, 5);
    await u.click(screen.getByRole("button", { name: "Review my entry" }));
    await u.click(screen.getByRole("button", { name: "Edit entry" }));
    const edited = screen.getByLabelText("Expression", {
      exact: true,
    }) as HTMLTextAreaElement;
    expect(edited).toHaveFocus();
    expect(edited.selectionStart).toBe(3);
    expect(edited.selectionEnd).toBe(5);
  });
  it("preserves the entry, question and cursor when clarification is abandoned after microphone failure", async () => {
    const u = user();
    render(<App />);
    await handoff(u);
    const field = screen.getByLabelText("Expression", {
      exact: true,
    }) as HTMLTextAreaElement;
    await u.type(field, "x + (1 / 2)");
    field.setSelectionRange(2, 5);
    await u.click(
      screen.getByRole("button", { name: "Ask for clarification" }),
    );
    await u.type(
      screen.getByLabelText("What would you like the student to clarify?"),
      "Which part is divided?",
    );
    await u.click(screen.getByRole("button", { name: "Pass to student" }));
    await u.click(screen.getByRole("button", { name: "I am the student" }));
    getUserMedia.mockRejectedValueOnce(
      new DOMException("Denied", "NotAllowedError"),
    );
    await u.click(screen.getByRole("button", { name: "Record my reply" }));
    await screen.findByRole("alert");
    await u.click(
      screen.getByRole("button", { name: "Return without a reply" }),
    );
    await u.click(screen.getByRole("button", { name: "I am the scribe" }));
    const restored = screen.getByLabelText("Expression", {
      exact: true,
    }) as HTMLTextAreaElement;
    expect(restored).toHaveValue("x + (1 / 2)");
    expect(restored).toHaveFocus();
    expect(restored.selectionStart).toBe(2);
    await u.click(
      screen.getByRole("button", { name: "Ask for clarification" }),
    );
    expect(
      screen.getByLabelText("What would you like the student to clarify?"),
    ).toHaveValue("Which part is divided?");
  });
  it("returns focus to Record after cancelling a pending request", async () => {
    const u = user();
    render(<App />);
    await u.click(
      screen.getByRole("button", { name: "Continue in English" }),
    );
    getUserMedia.mockImplementationOnce(() => new Promise(() => {}));
    await u.click(
      screen.getByRole("button", { name: "Record my description" }),
    );
    await u.click(
      screen.getByRole("button", { name: "Cancel microphone request" }),
    );
    expect(
      screen.getByRole("button", { name: "Record my description" }),
    ).toHaveFocus();
  });
});
