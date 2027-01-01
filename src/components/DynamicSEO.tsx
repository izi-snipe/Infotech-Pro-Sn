import React, { useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import SEO from './SEO';
import { CMS_MODULES, CMS_ROUTE_TO_SLUG, resolveCmsImage } from '../lib/cmsConfig';
import { usePageContent, usePageSeo } from '../hooks/usePageContent';
import starlinkVillaImg from '../assets/images/starlink_coastal_villa_1794800663084.jpg';

export const routeSeoConfig: Record<string, { title: string, description: string, keywords?: string, schema?: string }> = {
  '/': {
    title: "Informatique, Starlink, Vidéosurveillance & Téléphonie IP - Saly, Sénégal",
    description: "Infotech Pro Sn est votre partenaire informatique à Saly Portudal, Sénégal. Installations Starlink, caméras, réseaux, téléphonie IP (IPBX) et développement web.",
    keywords: "téléphonie IP, IPBX, PABX, Cisco, Yeastar, Grandstream, ZKTeco, informatique, assistance informatique, Starlink, CCTV, caméras de sécurité, vidéosurveillance, réseau Wi-Fi, développement web, ERP Odoo, logiciels de gestion, Saly, Sénégal",
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "LocalBusiness",
      "name": "Infotech Pro Sn",
      "image": "https://infotechpro.sn/logo.png",
      "@id": "https://infotechpro.sn",
      "url": "https://infotechpro.sn",
      "telephone": "+221766952767",
      "email": "infotechprosn@gmail.com",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "Quartier Saly",
        "addressLocality": "Saly Portudal",
        "addressRegion": "Thiès",
        "addressCountry": "SN"
      },
      "geo": {
        "@type": "GeoCoordinates",
        "latitude": 14.4449,
        "longitude": -17.0252
      },
      "openingHoursSpecification": {
        "@type": "OpeningHoursSpecification",
        "dayOfWeek": [
          "Monday",
          "Tuesday",
          "Wednesday",
          "Thursday",
          "Friday",
          "Saturday",
          "Sunday"
        ],
        "opens": "00:00",
        "closes": "23:59"
      },
      "description": "Expert informatique à Saly Portudal : Starlink, Videsurveillance, Développement Web et Réseau."
    })
  },
  '/services': {
    title: "Solutions Informatiques, Starlink, Réseaux & Téléphonie IP",
    description: "Expert en installation de kit Starlink, vidéosurveillance CCTV, téléphonie IP (IPBX), systèmes réseaux complets et développement de logiciels sur mesure à Saly.",
    keywords: "téléphonie IP, IPBX, PABX, Cisco, Yeastar, Grandstream, ZKTeco, assistance informatique, logiciels de gestion, Starlink, CCTV, vidéosurveillance, réseau, développement web, informatique, Saly, Sénégal, installation",
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ItemList",
      "itemListElement": [
        {
          "@type": "Service",
          "position": 1,
          "name": "Installation Starlink",
          "description": "Installation complète de votre matériel Starlink pour un internet satellite haut débit performant, peu importe votre localisation.",
          "provider": {
            "@type": "LocalBusiness",
            "name": "Infotech Pro Sn"
          }
        },
        {
          "@type": "Service",
          "position": 2,
          "name": "Vidéosurveillance (CCTV)",
          "description": "Sécurisez vos locaux professionnels ou votre domicile avec nos systèmes de vidéosurveillance modernes et visualisables sur smartphone.",
          "provider": {
            "@type": "LocalBusiness",
            "name": "Infotech Pro Sn"
          }
        },
        {
          "@type": "Service",
          "position": 3,
          "name": "Logiciels de Gestion & Web",
          "description": "Développement et installation de logiciels de gestion (ERP, Caisse) et création de sites web ou d'applications sur mesure.",
          "provider": {
            "@type": "LocalBusiness",
            "name": "Infotech Pro Sn"
          }
        }
      ]
    })
  },
  '/about': {
    title: "À Propos - Partenaire Informatique, Réseau & Téléphonie Saly",
    description: "Infotech Pro Sn est née de la volonté d'offrir un support technique de haut niveau à Saly et Mbour : Starlink, CCTV, Téléphonie IP, Réseau et Développement ERP.",
    keywords: "à propos, Infotech Pro Sn, Saly, Mbour, Sénégal, informatique, téléphonie IP, Odoo, Cisco, ZKTeco, Starlink, vidéosurveillance, réseau, contrôle d'accès",
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "AboutPage",
      "name": "À Propos de Infotech Pro Sn",
      "description": "L'expertise informatique de proximité au Sénégal sur la Petite Côte.",
      "mainEntity": {
        "@type": "Organization",
        "name": "Infotech Pro Sn",
        "url": "https://infotechpro.sn",
        "logo": "https://infotechpro.sn/logo.png",
        "foundingLocation": "Saly Portudal, Sénégal",
        "description": "Prestataire de services informatiques et télécoms"
      }
    })
  },
  '/streaming': {
    title: "Streaming Live & Événementiel - Dakar, Saly, Mbour",
    description: "Captation vidéo, live streaming multi-caméras, montage et solutions de visioconférence professionnelle pour vos événements au Sénégal.",
    keywords: "streaming, live streaming, événementiel, captation vidéo, montage vidéo, visioconférence, Dakar, Saly, Mbour, Sénégal",
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Service",
      "name": "Streaming & Événementiel",
      "description": "Captation vidéo, live streaming, montage technique et solutions de visioconférence pour vos événements.",
      "provider": {
        "@type": "LocalBusiness",
        "name": "Infotech Pro Sn",
        "address": {
          "@type": "PostalAddress",
          "addressLocality": "Saly",
          "addressCountry": "SN"
        }
      }
    })
  },
  '/contact': {
    title: "Contact & Localisation - Informatique Saly, Thiès, Mbour",
    description: "Contactez Infotech Pro Sn pour un dépannage informatique, une installation Starlink ou un devis web à Saly, Mbour, Somone, Ngaparou et sur toute la Petite Côte.",
    keywords: "contact, devis informatique, Saly, Mbour, dépannage informatique, installation Starlink, Sénégal",
    schema: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "ContactPage",
      "name": "Contact Infotech Pro Sn",
      "description": "Formulaire de contact et demande de devis informatique sur la Petite Côte (Sénégal).",
      "mainEntity": {
        "@type": "LocalBusiness",
        "name": "Infotech Pro Sn",
        "telephone": "+221766952767",
        "email": "infotechprosn@gmail.com",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "Quartier Saly",
          "addressLocality": "Saly Portudal",
          "addressRegion": "Thiès",
          "addressCountry": "SN"
        }
      }
    })
  },
  '/suivi': {
    title: "Suivi de devis - Espace Client Infotech Pro Sn",
    description: "Consultez l'avancement de votre demande de devis Starlink, CCTV, réseau ou développement web avec votre code de suivi ou votre compte Google.",
    keywords: "suivi devis, espace client, Infotech Pro Sn, Saly, Mbour, Sénégal"
  },
  '/admin': {
    title: "Tableau de bord Admin",
    description: "Gestion CMS et contacts."
  }
};

export default function DynamicSEO() {
  const { pathname } = useLocation();
  const slug = CMS_ROUTE_TO_SLUG[pathname];
  const cmsSeo = usePageSeo(slug);
  const globalSeo = usePageContent('seo_global', CMS_MODULES.seo_global.defaultContent);

  const staticConfig = routeSeoConfig[pathname];
  const baseUrl = (globalSeo.baseUrl || 'https://infotechpro.sn').replace(/\/+$/, '');
  const siteName = globalSeo.siteName || 'Infotech Pro Sn';

  const resolvedTitle =
    cmsSeo?.title || staticConfig?.title || globalSeo.defaultTitle;
  const resolvedDescription =
    cmsSeo?.description || staticConfig?.description || globalSeo.defaultDescription;
  const resolvedKeywords = cmsSeo?.keywords ?? staticConfig?.keywords;

  const rawOgImage = resolveCmsImage(
    cmsSeo?.ogImage || globalSeo.defaultOgImage,
    starlinkVillaImg
  );
  const resolvedImage = rawOgImage.startsWith('/')
    ? `${baseUrl}${rawOgImage}`
    : rawOgImage;

  const resolvedSchema = useMemo(() => {
    if (pathname === '/admin') return undefined;
    if (staticConfig?.schema) {
      try {
        const parsed = JSON.parse(staticConfig.schema) as Record<string, unknown>;
        if (pathname === '/') {
          parsed.name = siteName;
          parsed.url = baseUrl;
          parsed['@id'] = baseUrl;
          parsed.telephone = globalSeo.businessPhone;
          parsed.email = globalSeo.businessEmail;
          parsed.description = resolvedDescription;
          parsed.address = {
            '@type': 'PostalAddress',
            streetAddress: 'Quartier Saly',
            addressLocality: globalSeo.city,
            addressRegion: globalSeo.region,
            addressCountry: 'SN',
          };
        }
        return JSON.stringify(parsed);
      } catch {
        return staticConfig.schema;
      }
    }
    return JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'LocalBusiness',
      name: siteName,
      url: baseUrl,
      telephone: globalSeo.businessPhone,
      email: globalSeo.businessEmail,
      address: {
        '@type': 'PostalAddress',
        addressLocality: globalSeo.city,
        addressRegion: globalSeo.region,
        addressCountry: 'SN',
      },
      description: resolvedDescription,
    });
  }, [pathname, staticConfig, siteName, baseUrl, globalSeo, resolvedDescription]);

  const canonical = `${baseUrl}${pathname}`;

  return (
    <SEO
      title={resolvedTitle}
      description={resolvedDescription}
      keywords={resolvedKeywords}
      name={siteName}
      image={resolvedImage}
      schema={resolvedSchema}
      url={canonical}
      canonicalUrl={canonical}
    />
  );
}
