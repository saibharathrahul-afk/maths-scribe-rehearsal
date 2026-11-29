import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { expect, it } from "vitest";
import App from "../src/app/App";
import { getPack, languages, reviewStatus } from "../src/content/locales";

it.each(languages)(
  "keeps $name draft/review status visible without granting approval",
  async (language) => {
    const user = userEvent.setup();
    const { copy } = getPack(language.locale);
    render(<App />);
    if (language.locale !== "en-IN")
      await user.click(
        screen.getByRole("radio", { name: new RegExp(language.name) }),
      );
    await user.click(screen.getByText("Language details"));
    expect(screen.getByText(copy.textStatus)).toBeVisible();
    expect(screen.getByText(copy.pronunciationStatus)).toBeVisible();
    expect(
      screen.getByText(
        language.locale === "en-IN"
          ? copy.audioStatus
          : copy.regionalAudioStatus,
      ),
    ).toBeVisible();
    const begin = screen.getByRole("button", {
      name: /^Continue in/,
    });
    if (language.locale !== "en-IN") {
      expect(begin).toBeDisabled();
      await user.click(
        screen.getByRole("checkbox", { name: copy.reviewAcknowledgement }),
      );
    }
    await user.click(begin);
    expect(document.querySelector(".language-label")).toHaveTextContent(
      copy.available,
    );
    expect(reviewStatus[language.locale]).toMatchObject({
      textReview: "pending",
      audioReview: "pending",
      pronunciationReview: "pending",
      reviewer: null,
    });
  },
);
