"use client";

import { useState, type PointerEvent } from "react";
import Image from "next/image";
import { useLocale } from "./LocaleProvider";

const poses = {
  default: "/profile/photoperfil-0.png",
  skills: "/profile/photoperfil-1.png",
  experience: "/profile/photoperfil-2.png",
  languages: "/profile/photoperfil-3.png",
};

export function AboutSummary() {
  const { capabilities, profile, ui, workHistory } = useLocale().content;
  const [pose, setPose] = useState<keyof typeof poses>("default");
  // Other poses are only downloaded the first time they are shown.
  const [shown, setShown] = useState<(keyof typeof poses)[]>(["default"]);
  const [hasProfileImage, setHasProfileImage] = useState(true);
  // Decorative: a mouse over a row changes the portrait. All the text is always visible.
  const posing = (name: keyof typeof poses) => ({
    onPointerEnter: (event: PointerEvent) => { if (event.pointerType !== "mouse") return; setPose(name); setShown((names) => names.includes(name) ? names : [...names, name]); },
    onPointerLeave: () => setPose("default"),
  });

  return (
    <section className="about shell" id="about" aria-labelledby="about-title">
      <div className="about-grid">
        <aside className="about-profile-card" aria-label={ui.profileArtwork}>
          {hasProfileImage ? (
            <div className="about-profile-art">
              {shown.map((name) => (
                <Image
                  key={name}
                  className="about-profile-svg"
                  data-active={name === pose}
                  aria-hidden={name !== pose}
                  src={poses[name]}
                  alt="Resta Giuliano"
                  fill
                  sizes="(max-width: 1000px) 330px, 410px"
                  onError={() => setHasProfileImage(false)}
                />
              ))}
            </div>
          ) : (
            <div className="about-profile-fallback" aria-hidden="true">RG</div>
          )}
          <div className="about-profile-caption"><span>Resta Giuliano</span><small>{profile.role}</small></div>
        </aside>

        <div className="about-content">
          <p className="about-intro">{ui.aboutIntro}</p>
          <h2 id="about-title">{ui.aboutTitle}</h2>
          <p className="about-bio">{ui.aboutBio}</p>
          <div className="about-sheet">
            <section className="about-row" {...posing("experience")}>
              <h3>{ui.aboutLabels.experience}</h3>
              <ul className="about-jobs">
                {workHistory.map((job) => (
                  <li key={job.company}>
                    <p><strong>{job.company}</strong><span>{job.period}</span></p>
                    <p>{job.role}</p>
                    <p>{job.summary}</p>
                  </li>
                ))}
              </ul>
            </section>
            <section className="about-row" {...posing("skills")}>
              <h3>{ui.aboutLabels.skills}</h3>
              <dl>{capabilities.groups.map((group) => <div key={group.title}><dt>{group.title}</dt><dd>{group.items.join(", ")}</dd></div>)}</dl>
            </section>
            <section className="about-row" {...posing("languages")}>
              <h3>{ui.aboutLabels.languages}</h3>
              <ul className="about-inline">{capabilities.languages.map((language) => <li key={language}>{language}</li>)}</ul>
            </section>
            <section className="about-row">
              <h3>{ui.aboutLabels.location}</h3>
              <p>{profile.location}</p>
            </section>
          </div>
        </div>
      </div>
    </section>
  );
}
