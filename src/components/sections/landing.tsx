import Image, { getImageProps } from "next/image";
import { ArrowRight, BedDouble, Coffee, Flag, MapPin, Sun, TrainFront, Utensils } from "lucide-react";
import { home, packageContent, site } from "@/lib/content";
import { CountUp } from "@/components/ui/count-up";
import { ClosingScene, HeroScene, Reveal } from "./landing-motion";
import { JourneyMotion } from "./journey-motion";
import { ExperienceGallery } from "./experience-gallery";
import { RevealText } from "./reveal-text";

const icons = { dinner: Utensils, hotel: BedDouble, breakfast: Coffee, golf: Flag, lunch: Sun };

function FooterNavigation() {
  return (
    <nav aria-label={site.footerNavLabel} className="site-nav">
      {site.navigation.map(({ id, label }) => (
        <a key={id} href={`#${id}`} className={id === "inquire" ? "nav-inquire" : undefined}>{label}</a>
      ))}
    </nav>
  );
}

export function Hero() {
  const { hero } = home;
  const imageProps = { alt: "", fill: true, sizes: "100vw" } as const;
  const { props: desktop } = getImageProps({ ...imageProps, src: hero.image });
  const { props: mobile } = getImageProps({ ...imageProps, src: hero.mobileImage });
  return (
    <HeroScene brand={site.brand} photo={(
      <picture>
        <source media="(max-width: 680px)" srcSet={mobile.srcSet} sizes={mobile.sizes} />
        {/* next/image supplies the optimizer URLs for both crops. */}
        <img {...desktop} alt="" className="panel-image hero-image" loading="eager" fetchPriority="high" />
      </picture>
    )}>
      <div className="hero-content container">
        <p className="hero-location" data-text-support>{hero.location}</p>
        <h1 id="hero-title" data-hero-title><RevealText>{site.brand}</RevealText><span className="hero-title-rule" aria-hidden="true" /></h1>
        <p className="hero-tagline"><RevealText>{hero.tagline}</RevealText></p>
        <a className="paper-link hero-cta" href="#stay-and-play" data-text-support>{hero.cta}<span className="cta-arrow"><ArrowRight aria-hidden="true" /></span></a>
      </div>
    </HeroScene>
  );
}

export function Experience() {
  return (
    <section id="experience" tabIndex={-1} className="section container" aria-labelledby="experience-title">
      <Reveal><h2 id="experience-title"><RevealText>{home.experience.heading}</RevealText></h2></Reveal>
      <ExperienceGallery items={home.experience.items} controls={home.experience.controls} />
      <noscript>
        <style>{".cover-flow { display: none; }"}</style>
        <ul className="experience-fallback">
          {home.experience.items.map(({ id, title, description, image, alt }) => (
            <li key={id}>
              <div><Image src={image} alt={alt} fill sizes="(max-width: 680px) 88vw, 44vw" /></div>
              <h3>{title}</h3>
              <p>{description}</p>
            </li>
          ))}
        </ul>
      </noscript>
    </section>
  );
}

export function StayAndPlay() {
  const details = packageContent;
  return (
    <section id="stay-and-play" tabIndex={-1} className="section dark-section package" aria-labelledby="package-title">
      <Reveal className="container">
        <h2 id="package-title" className="gold-italic"><RevealText>{details.title}</RevealText></h2>
        <p className="package-price" data-text-support>{details.from} <span><CountUp value={details.usd} format="usd" /> <span className="price-divider">/</span> <CountUp value={details.jpy} format="jpy" /></span></p>
        <p className="package-unit" data-text-support>{details.unit}</p>
        <p className="package-unit" data-text-support>{details.description}</p>
        <ul className="package-inclusions">
          {details.inclusions.map(({ id, label }) => {
            const Icon = icons[id];
            return <li key={id}><Icon aria-hidden="true" />{label}</li>;
          })}
          <li className="package-transfer"><TrainFront aria-hidden="true" /><span>{details.transferLabel}<small>{details.once}</small></span></li>
        </ul>
        <a className="gold-link" href="#inquire">{details.cta}<span className="cta-arrow"><ArrowRight aria-hidden="true" /></span></a>
      </Reveal>
    </section>
  );
}

export function Journey() {
  const { pickup, dropoff, once, repeat, heading, inclusions } = packageContent;
  return (
    <section className="section container" aria-labelledby="journey-title">
      <h2 id="journey-title">{heading}</h2>
      <JourneyMotion>
        <ol className="journey">
          <li className="journey-stage">
            <span className="journey-node" data-journey-node><TrainFront aria-hidden="true" /></span>
            <div className="journey-copy">
              <p className="journey-label">{once}</p>
              <h3>{pickup.title}</h3>
              <p>{pickup.description}</p>
            </div>
          </li>
          <li className="journey-stage journey-repeat">
            <span className="journey-node" data-journey-node><Sun aria-hidden="true" /></span>
            <div className="journey-copy">
              <p className="journey-label">{repeat}</p>
              <ol>
                {inclusions.map(({ id, label }) => {
                  const Icon = icons[id];
                  return (
                    <li key={id}>
                      <span className="journey-highlight" data-journey-highlight aria-hidden="true" />
                      <Icon aria-hidden="true" />{label}
                    </li>
                  );
                })}
              </ol>
            </div>
          </li>
          <li className="journey-stage">
            <span className="journey-node" data-journey-node><ArrowRight aria-hidden="true" /></span>
            <div className="journey-copy">
              <p className="journey-label">{once}</p>
              <h3>{dropoff.title}</h3>
              <p>{dropoff.description}</p>
            </div>
          </li>
        </ol>
      </JourneyMotion>
    </section>
  );
}

export function Location() {
  const { location } = home;
  const point = encodeURIComponent(site.coordinates);
  const { north, south, east, west } = location.mapBounds;
  const pins = [
    { label: site.brand, coordinates: site.coordinates, icon: Flag },
    { label: location.stationName, coordinates: location.stationCoordinates, icon: TrainFront },
  ];
  return (
    <section id="location" tabIndex={-1} className="section container location-layout" aria-labelledby="location-title">
      <Reveal>
        <h2 id="location-title"><RevealText>{location.town}</RevealText><br /><RevealText>{location.prefecture}</RevealText></h2>
        <address className="location-address">
          <MapPin aria-hidden="true" />
          <strong>{site.address}</strong>
        </address>
        <div className="location-travel">
          <p className="location-shuttle"><TrainFront aria-hidden="true" /><strong>{location.shuttle}</strong></p>
          <p><strong>{location.railHeading}</strong>{" "}{location.railConnection}</p>
          <p>{location.shuttleConfirmation}</p>
        </div>
        <a className="directions" href={`https://www.google.com/maps/dir/?api=1&destination=${point}`}><MapPin aria-hidden="true" />{location.directions}</a>
      </Reveal>
      <figure className="location-map">
        <Image src={location.mapImage} alt={location.mapTitle} fill sizes="(max-width: 680px) 90vw, 60vw" />
        {pins.map(({ label, coordinates, icon: Icon }) => {
          const [lat, lon] = coordinates.split(",").map(Number);
          const left = `${(lon - west) / (east - west) * 100}%`;
          const top = `${(north - lat) / (north - south) * 100}%`;
          return (
            <a key={label} className="map-pin" style={{ left, top }} href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(coordinates)}`}>
              <Icon aria-hidden="true" />{label}
            </a>
          );
        })}
        <figcaption><a href="https://www.openstreetmap.org/copyright">{location.mapCredit}</a></figcaption>
      </figure>
    </section>
  );
}

export function Closing() {
  const { closing } = home;
  return (
    <ClosingScene photo={<Image src={closing.image} alt="" fill sizes="100vw" />}>
      <h2 id="closing-title"><RevealText>{closing.heading}</RevealText></h2>
      <a className="paper-link" href="#inquire" data-text-support>{closing.cta}<span className="cta-arrow"><ArrowRight aria-hidden="true" /></span></a>
    </ClosingScene>
  );
}

export function Footer() {
  return (
    <footer className="dark-section">
      <div className="container site-footer">
        <div>
          <a className="wordmark" href="#top">{site.name}</a>
          <p lang="ja">{site.japaneseName}</p>
          <p>{site.operator}</p>
          <address>{site.address}</address>
        </div>
        <FooterNavigation />
      </div>
    </footer>
  );
}
