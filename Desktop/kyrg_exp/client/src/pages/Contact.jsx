import { MediaFrame } from "../components/MediaFrame.jsx";
import { Reveal } from "../components/Reveal.jsx";
import { HERO_MOSAIC } from "../lib/images.js";

export function Contact() {
  return (
    <>
      <Reveal>
        <h1>Контакты</h1>
        <p>Оставьте заявку — ответим с предложением по датам и бюджету.</p>
      </Reveal>
      <div className="split-section" style={{ marginTop: "1.5rem" }}>
        <Reveal delay={50}>
          <form
            className="form"
            onSubmit={(e) => {
              e.preventDefault();
              alert("Демо: форма не отправляется. Подключите бэкенд или почту.");
            }}
          >
            <label>
              Имя
              <input name="name" type="text" autoComplete="name" required />
            </label>
            <label>
              Email
              <input name="email" type="email" autoComplete="email" required />
            </label>
            <label>
              Сообщение
              <textarea
                name="message"
                required
                placeholder="Даты, состав группы…"
              />
            </label>
            <button type="submit" className="btn">
              Отправить
            </button>
          </form>
        </Reveal>
        <Reveal className="split-section__visual" delay={100}>
          <MediaFrame
            src={HERO_MOSAIC[1]}
            alt="Пейзаж: озеро и горы"
            ratio="4/5"
          />
        </Reveal>
      </div>
    </>
  );
}
