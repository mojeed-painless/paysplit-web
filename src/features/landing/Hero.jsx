import StoreButton from './StoreButton.jsx';
import './Hero.css';

export default function Hero() {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero__stage" aria-hidden="false">
        <div className="hero__device">
          <img
            className="hero__laptop"
            src="/assets/laptop-body.webp"
            alt="Laptop displaying the PaySplit dashboard"
          />
          <img
            className="hero__screen"
            src="/assets/laptop-screen.webp"
            alt="PaySplit dashboard showing unallocated balance, split allocation and salary partition"
          />
        </div>
        <img className="hero__desk" src="/assets/desk-surface.webp" alt="" />
        <img className="hero__glow" src="/assets/glow.webp" alt="" />
      </div>

      <div className="hero__content">
        <h1 id="hero-title" className="hero__title">
          We automate salary partitions that ignite financial clarity.
        </h1>
        <div className="hero__stores">
          <StoreButton
            icon={<img src="/assets/apple.png" alt="" />}
            eyebrow="Download on the"
            label="App Store"
          />
          <StoreButton
            icon={<img src="/assets/play-store.png" alt="" />}
            eyebrow="Download on the"
            label="Google play"
          />
        </div>
      </div>
    </section>
  );
}
