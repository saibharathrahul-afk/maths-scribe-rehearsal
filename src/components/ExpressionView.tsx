import { useContent } from "../app/LocaleContext";
import { strip, type Expr } from "../domain/expression";
import { describe } from "../content/describe";
function Visual({ expr }: { expr: Expr }) {
  const e = strip(expr);
  switch (e.kind) {
    case "number":
      return <>{e.value}</>;
    case "variable":
      return <i>x</i>;
    case "fraction":
      return (
        <span className="fraction">
          <span>
            <Visual expr={e.numerator} />
          </span>
          <span>
            <Visual expr={e.denominator} />
          </span>
        </span>
      );
    case "power":
      return (
        <>
          <span>
            (<Visual expr={e.base} />)
          </span>
          <sup>
            <Visual expr={e.exponent} />
          </sup>
        </>
      );
    case "add":
    case "subtract":
      return (
        <span>
          (<Visual expr={e.left} /> {e.kind === "add" ? "+" : "−"}{" "}
          <Visual expr={e.right} />)
        </span>
      );
    default:
      return null;
  }
}
export function ExpressionView({ expr, description = true }: { expr: Expr; description?: boolean }) {
  const { copy, en, locale } = useContent();

  return (
    <>
      <div className="expression" aria-hidden="true">
        <Visual expr={expr} />
      </div>
      {description && <p className="structural-description">{describe(expr, locale)}.</p>}
    </>
  );
}
