/**
 * A round rubber-stamp badge with text set on a circle. Purely decorative.
 * `id` must be unique on the page because the text follows a path by reference.
 */
export default function Stamp({ id, text, className = '' }) {
  return (
    <svg className={`stamp ${className}`} viewBox="0 0 200 200" aria-hidden="true" focusable="false">
      <defs>
        <path id={id} d="M100,100 m-72,0 a72,72 0 1,1 144,0 a72,72 0 1,1 -144,0" />
      </defs>
      <circle className="stamp__disc" cx="100" cy="100" r="97" />
      <circle className="stamp__ring" cx="100" cy="100" r="50" />
      <g className="stamp__spin">
        <text className="stamp__text">
          <textPath href={`#${id}`} textLength="440" lengthAdjust="spacing">
            {text}
          </textPath>
        </text>
      </g>
      <path className="stamp__check" d="M79 101l15 15 29-33" />
    </svg>
  );
}
