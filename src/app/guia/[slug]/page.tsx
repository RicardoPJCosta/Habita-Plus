import Link from "next/link";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { getTranslations } from "next-intl/server";
import { ChevronLeft, ExternalLink } from "lucide-react";

type LangCode = "pt" | "en" | "fr";

// Full article content — mirrors supabase/seed.sql
const ARTICLES: Record<string, Record<LangCode, { title: string; content: string }>> = {
  "contrato-arrendamento": {
    pt: {
      title: "O Contrato de Arrendamento",
      content: `## O Contrato de Arrendamento

Todo o arrendamento deve ser formalizado por **escrito**. Um contrato verbal não é suficiente para te proteger legalmente.

### O que deve constar no contrato:
- Identificação do senhorio e do inquilino
- Descrição do imóvel (morada, fração, área)
- Valor da renda e data de pagamento
- Duração do contrato
- Depósito de segurança (caução)

### Registo do contrato
O contrato deve ser **registado nas Finanças** pelo senhorio. Se não estiver registado, o inquilino não paga IRS sobre a renda.

### Receibo de renda
O senhorio é obrigado a emitir **recibo de renda** (eletrónico ou físico) por cada pagamento.

> **Atenção:** Se não tiveres contrato escrito, tens menos proteção legal. Pede sempre um contrato por escrito.`,
    },
    en: {
      title: "The Rental Agreement",
      content: `## The Rental Agreement

Every rental must be formalized **in writing**. A verbal agreement is not sufficient to protect you legally.

### What must be in the contract:
- Identification of landlord and tenant
- Property description (address, unit, area)
- Rent amount and payment date
- Contract duration
- Security deposit

### Contract registration
The contract must be **registered with Tax Authorities** by the landlord.

### Rent receipt
The landlord must issue a **rent receipt** for each payment.

> **Note:** Without a written contract, you have less legal protection. Always ask for a written contract.`,
    },
    fr: {
      title: "Le Contrat de Location",
      content: `## Le Contrat de Location

Toute location doit être formalisée **par écrit**. Un accord verbal ne suffit pas pour vous protéger légalement.

### Ce qui doit figurer dans le contrat :
- Identification du propriétaire et du locataire
- Description du bien (adresse, fraction, superficie)
- Montant du loyer et date de paiement
- Durée du contrat
- Dépôt de garantie

> **Attention :** Sans contrat écrit, vous avez moins de protection juridique. Demandez toujours un contrat écrit.`,
    },
  },
  "direitos-basicos-inquilino": {
    pt: {
      title: "Direitos Básicos do Inquilino",
      content: `## Direitos Básicos do Inquilino

### Tens direito a:
- **Habitação em boas condições** — o imóvel deve ser habitável e seguro
- **Privacidade** — o senhorio não pode entrar sem aviso prévio (mínimo 24h)
- **Não ser discriminado** — por nacionalidade, religião, raça ou orientação sexual
- **Aviso prévio de despejo** — mínimo de 60 a 240 dias, conforme o caso
- **Renovação automática** do contrato, salvo aviso em contrário

### Não podes ser despejado por:
- Teres filhos
- Seres de outra nacionalidade
- Queixares-te à câmara sobre as condições do imóvel

### Em caso de despejo ilegal
Podes recorrer ao **tribunal** ou ao **IHRU (Instituto da Habitação e da Reabilitação Urbana)**.`,
    },
    en: {
      title: "Basic Tenant Rights",
      content: `## Basic Tenant Rights

### You have the right to:
- **Habitable housing** — the property must be safe and livable
- **Privacy** — landlord cannot enter without prior notice (minimum 24h)
- **Non-discrimination** — by nationality, religion, race or sexual orientation
- **Prior notice of eviction** — minimum 60 to 240 days
- **Automatic contract renewal** unless otherwise notified

### You cannot be evicted for:
- Having children
- Being of foreign nationality
- Reporting housing conditions to the municipality

### In case of illegal eviction
You can appeal to the **courts** or **IHRU (Housing and Urban Rehabilitation Institute)**.`,
    },
    fr: {
      title: "Droits Fondamentaux du Locataire",
      content: `## Droits Fondamentaux du Locataire

### Vous avez le droit à :
- **Un logement en bon état** — le bien doit être habitable et sûr
- **La vie privée** — le propriétaire ne peut pas entrer sans préavis (minimum 24h)
- **La non-discrimination** — par nationalité, religion, race ou orientation sexuelle
- **Un préavis d'expulsion** — minimum 60 à 240 jours
- **Le renouvellement automatique** du contrat sauf avis contraire`,
    },
  },
  "alojamento-ilegal": {
    pt: {
      title: "O que é um Alojamento Ilegal",
      content: `## O que é um Alojamento Ilegal

Um alojamento é **ilegal** quando:

- **Não tem licença de habitação** (alvará) emitida pela câmara municipal
- É uma **construção clandestina** sem permissão de construção
- Está a ser utilizado para fins diferentes do licenciado (ex: armazém como casa)
- **Excede a lotação** prevista (ex: 20 pessoas num T2)
- Não cumpre as **normas mínimas de habitabilidade**

### Sinais de alerta:
- Ausência de contrato de arrendamento
- Renda paga em dinheiro, sem recibo
- Portas trancadas por fora
- Ausência de saídas de emergência
- Problemas com humidade, falta de luz natural, sem casa de banho

### Como denunciar:
Usa esta app para fazer uma denúncia segura e anónima, ou contacta diretamente a câmara municipal.`,
    },
    en: {
      title: "What is Illegal Housing",
      content: `## What is Illegal Housing

Housing is **illegal** when:
- It has no **habitation license** from the municipality
- It is an **unauthorized construction**
- It is used for purposes other than licensed (e.g., warehouse as home)
- It **exceeds occupancy** limits
- It does not meet **minimum habitability standards**

### Warning signs:
- No rental contract
- Rent paid in cash, no receipt
- Doors locked from outside
- No emergency exits
- Damp, no natural light, no bathroom

### How to report:
Use this app for a safe and anonymous report.`,
    },
    fr: {
      title: "Qu'est-ce qu'un Logement Illégal",
      content: `## Qu'est-ce qu'un Logement Illégal

Un logement est **illégal** lorsque :
- Il n'a pas de **permis d'habitation** de la mairie
- C'est une **construction non autorisée**
- Il est utilisé à des fins autres que celles autorisées
- Il **dépasse la capacité** d'occupation prévue
- Il ne respecte pas les **normes minimales d'habitabilité**

### Comment signaler :
Utilisez cette application pour un signalement sûr et anonyme.`,
    },
  },
  "condicoes-minimas-habitabilidade": {
    pt: {
      title: "Condições Mínimas de Habitabilidade",
      content: `## Condições Mínimas de Habitabilidade

Em Portugal, a lei define condições mínimas que qualquer habitação deve cumprir:

### Estrutura e segurança:
- Paredes, teto e chão em bom estado (sem risco de colapso)
- Janelas e portas a funcionar
- Sem infiltrações de água graves

### Instalações essenciais:
- **Eletricidade** e **água corrente** potável
- **Casa de banho** com sanita, lavatório e chuveiro/banheira
- **Sistema de esgotos** ligado à rede pública ou fossa séptica

### Salubridade:
- **Luz natural** em pelo menos um compartimento
- **Ventilação** adequada
- Ausência de humidade excessiva

### Dimensões mínimas:
- Quarto: mínimo **8 m²** para uma pessoa, **12 m²** para duas
- Sala/estar: mínimo **10.5 m²**
- Cozinha: mínimo **6.5 m²**

> Se a tua habitação não cumpre algum destes requisitos, tens o direito de exigir reparações ao senhorio.`,
    },
    en: {
      title: "Minimum Habitability Standards",
      content: `## Minimum Habitability Standards

Portuguese law defines minimum conditions every home must meet:

### Structure and safety:
- Walls, ceiling and floor in good condition
- Working windows and doors
- No serious water infiltration

### Essential installations:
- **Electricity** and **running potable water**
- **Bathroom** with toilet, sink and shower/bathtub
- **Sewage** connected to public network or septic tank

### Health:
- **Natural light** in at least one room
- Adequate **ventilation**
- No excessive humidity

### Minimum dimensions:
- Bedroom: minimum **8 m²** for one person, **12 m²** for two
- Living room: minimum **10.5 m²**`,
    },
    fr: {
      title: "Normes Minimales d'Habitabilité",
      content: `## Normes Minimales d'Habitabilité

La loi portugaise définit des conditions minimales que tout logement doit respecter :

### Structure et sécurité :
- Murs, plafond et sol en bon état
- Fenêtres et portes fonctionnelles
- Pas d'infiltration d'eau grave

### Installations essentielles :
- **Électricité** et **eau courante** potable
- **Salle de bain** avec toilettes, lavabo et douche
- **Égouts** connectés au réseau public`,
    },
  },
  "como-fazer-denuncia": {
    pt: {
      title: "Como Fazer uma Denúncia",
      content: `## Como Fazer uma Denúncia

### 1. Através desta app (recomendado)
- Anónimo e seguro
- Com foto e localização GPS
- Acompanhamento do estado

### 2. Câmara Municipal
- Pessoalmente no balcão de atendimento
- Por email ou formulário online

### 3. PSP / GNR
- Para situações de **risco imediato** ou crimes
- Linha de emergência: **112**
- Linha de apoio à vítima: **116 006**

### 4. Segurança Social
- Para situações de **vulnerabilidade social**
- Linha Nacional de Emergência Social: **144**

### 5. IHRU
- ihru.pt / 218 929 200

> **A tua denúncia pode salvar vidas.** Uma suspeita fundamentada é suficiente.`,
    },
    en: {
      title: "How to Make a Report",
      content: `## How to Make a Report

### 1. Through this app (recommended)
- Anonymous and safe
- With photo and GPS location

### 2. Municipality
- In person or by email/online form

### 3. Police (PSP/GNR)
- Emergency: **112**
- Victim support: **116 006**

### 4. Social Security
- Social Emergency: **144**

### 5. IHRU
- ihru.pt / 218 929 200

> **Your report can save lives.**`,
    },
    fr: {
      title: "Comment Faire un Signalement",
      content: `## Comment Faire un Signalement

### 1. Via cette application (recommandé)
- Anonyme et sûr

### 2. Mairie
- En personne ou par email

### 3. Police (PSP/GNR)
- Urgence : **112**
- Aide aux victimes : **116 006**

### 4. Sécurité Sociale
- Urgence sociale : **144**`,
    },
  },
  "contactos-uteis-nacionais": {
    pt: {
      title: "Contactos Nacionais",
      content: `## Contactos Nacionais

### Emergências
| Serviço | Contacto |
|---------|----------|
| Emergência geral | **112** |
| Apoio à vítima | **116 006** |
| Emergência social | **144** |
| SOS Racismo | **707 200 600** |

### Habitação e Direitos
| Entidade | Contacto |
|----------|----------|
| IHRU | ihru.pt / **218 929 200** |
| DECO | deco.proteste.pt |
| Ordem dos Advogados | oa.pt |
| Provedoria de Justiça | **213 924 000** |

### Apoio a Imigrantes
| Entidade | Contacto |
|----------|----------|
| AIMA | aima.gov.pt |
| SOS Imigrante | **808 257 257** |
| Linha Refugiado | **210 110 010** |

### Segurança Social
| Serviço | Contacto |
|---------|----------|
| Linha Seg. Social | **300 502 502** |
| RSI | seg-social.pt |`,
    },
    en: {
      title: "National Contacts",
      content: `## National Contacts

### Emergencies
| Service | Contact |
|---------|---------|
| General emergency | **112** |
| Victim support | **116 006** |
| Social emergency | **144** |

### Housing & Rights
| Entity | Contact |
|--------|---------|
| IHRU | ihru.pt / **218 929 200** |
| DECO | deco.proteste.pt |
| Bar Association | oa.pt |

### Immigrant Support
| Entity | Contact |
|--------|---------|
| AIMA | aima.gov.pt |
| SOS Immigrant | **808 257 257** |
| Refugee Line | **210 110 010** |`,
    },
    fr: {
      title: "Contacts Nationaux",
      content: `## Contacts Nationaux

### Urgences
| Service | Contact |
|---------|---------|
| Urgence générale | **112** |
| Aide aux victimes | **116 006** |
| Urgence sociale | **144** |

### Soutien aux Immigrants
| Entité | Contact |
|--------|---------|
| AIMA | aima.gov.pt |
| SOS Immigrant | **808 257 257** |`,
    },
  },
};

function renderMarkdown(text: string): string {
  return text
    .replace(/^## (.+)$/gm, '<h2 class="text-xl font-bold text-gray-900 mt-6 mb-3">$1</h2>')
    .replace(/^### (.+)$/gm, '<h3 class="text-base font-semibold text-gray-800 mt-4 mb-2">$1</h3>')
    .replace(/\*\*(.+?)\*\*/g, '<strong class="font-semibold text-gray-900">$1</strong>')
    .replace(/^- (.+)$/gm, '<li class="ml-4 text-gray-700 mb-1">• $1</li>')
    .replace(/^> (.+)$/gm, '<blockquote class="border-l-4 border-blue-300 bg-blue-50 px-4 py-2 my-3 text-sm text-blue-800 rounded-r-lg">$1</blockquote>')
    .replace(/^\| (.+) \|$/gm, (_, cells) => {
      const cols = cells.split(" | ");
      if (cols[0].match(/^[-]+$/)) return "";
      return `<tr>${cols.map((c: string) => `<td class="border border-gray-200 px-3 py-2 text-sm text-gray-700">${c.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')}</td>`).join("")}</tr>`;
    })
    .replace(/((<tr>[\s\S]*?<\/tr>)+)/g, '<table class="w-full border-collapse border border-gray-200 rounded-lg overflow-hidden my-4">$1</table>')
    .replace(/\n\n/g, '</p><p class="text-gray-700 mb-3">')
    .replace(/^(?!<)(.+)$/gm, '<p class="text-gray-700 mb-3">$1</p>');
}

export default async function GuiaSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const cookieStore = await cookies();
  const cookieLang = cookieStore.get("locale")?.value ?? "pt";
  const lang = (["pt", "en", "fr"].includes(cookieLang) ? cookieLang : "pt") as LangCode;
  const t = await getTranslations("guide");
  const article = ARTICLES[slug];
  if (!article) notFound();

  const content = article[lang] ?? article.pt;
  const html = renderMarkdown(content.content);

  return (
    <div className="mx-auto max-w-2xl px-4 py-10">
      {/* Back */}
      <Link
        href="/guia"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-700 mb-6 transition-colors"
      >
        <ChevronLeft className="w-4 h-4" />
        {t("back")}
      </Link>

      {/* Article header */}

      <h1 className="text-2xl font-bold text-gray-900 mb-6">{content.title}</h1>

      <div
        className="prose-sm max-w-none"
        dangerouslySetInnerHTML={{ __html: html }}
      />

      {/* CTA */}
      <div className="mt-10 pt-6 border-t flex flex-col sm:flex-row gap-3">
        <Link
          href="/denunciar"
          className="inline-flex items-center justify-center gap-2 bg-blue-600 text-white font-medium px-5 py-2.5 rounded-lg hover:bg-blue-700 transition-colors text-sm"
        >
          {t("report_cta")}
        </Link>
        <Link
          href="/mapa"
          className="inline-flex items-center justify-center gap-2 border border-gray-200 text-gray-700 font-medium px-5 py-2.5 rounded-lg hover:bg-gray-50 transition-colors text-sm"
        >
          <ExternalLink className="w-4 h-4" />
          {t("map_cta")}
        </Link>
      </div>
    </div>
  );
}
