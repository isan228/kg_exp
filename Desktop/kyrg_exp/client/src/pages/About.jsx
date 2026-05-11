import { MediaFrame } from "../components/MediaFrame.jsx";
import { Reveal } from "../components/Reveal.jsx";
import { DEFAULT_HERO } from "../lib/images.js";

export function About() {
  return (
    <>
      <Reveal>
        <h1>О нас</h1>
      </Reveal>
      <div className="split-section split-section--reverse">
        <div className="prose split-section__text">
          <Reveal delay={40}>
            <p>
              Kyrg Exp — небольшое турагентство с фокусом на честные маршруты по
              Кыргызстану: горы Иссык-Куля и Сон-Куля, южный Ош, столичный регион и
              выезды в заповедники.
            </p>
            <p>
              Мы работаем с проверенными водителями и гидами, помогаем с
              разрешениями в зонах и подбираем жильё — от гостиниц до юрт на
              высокогорных пастбищах.
            </p>
          </Reveal>
        </div>
        <Reveal className="split-section__visual" delay={120}>
          <MediaFrame
            src={DEFAULT_HERO}
            alt="Высокогорный пейзаж"
            ratio="4/5"
            frameClass="media-frame--kb"
          />
        </Reveal>
      </div>
    </>
  );
}
