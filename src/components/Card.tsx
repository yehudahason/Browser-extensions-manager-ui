import { useId } from "react";
import { assetUrl } from "../lib/extensions";
import type { Extension } from "../types/extension";

interface CardProps {
  extension: Extension;
  onToggle: (name: string) => void;
  onRemove: (name: string) => void;
}

export default function Card({ extension, onToggle, onRemove }: CardProps) {
  const { logo, name, description, isActive } = extension;
  const id = useId();

  return (
    <article className="card" aria-labelledby={`${id}-title`}>
      <div className="top-card">
        <img src={assetUrl(logo)} alt="" />
        <div className="text">
          <h2 id={`${id}-title`} className="card-title">{name}</h2>
          <p className="card-description">{description}</p>
        </div>
      </div>
      <div className="bottom-card">
        <button
          type="button"
          className="btn"
          data-card-action="remove"
          onClick={() => onRemove(name)}
          aria-label={`Remove ${name}`}
        >
          Remove
        </button>
        <div className="toggle-group">
          <input
            type="checkbox"
            role="switch"
            id={`${id}-toggle`}
            data-card-action="toggle"
            checked={isActive}
            onChange={() => onToggle(name)}
          />
          <label htmlFor={`${id}-toggle`} className="toggle-label">
            <span className="sr-only">{name}</span>
          </label>
        </div>
      </div>
    </article>
  );
}
