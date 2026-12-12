-- ============================================================
-- Habita+ — Seed Data
-- ============================================================
-- Run AFTER 001_initial_schema.sql
-- ============================================================

-- ============================================================
-- GUIDE ENTRIES — Direitos do Inquilino
-- ============================================================

insert into public.guide_entries
  (slug, category, order_index, title_pt, title_en, title_fr, content_pt, content_en, content_fr)
values
(
  'contrato-arrendamento',
  'direitos_inquilino',
  1,
  'O Contrato de Arrendamento',
  'The Rental Agreement',
  'Le Contrat de Location',
  '## O Contrato de Arrendamento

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

> **Atenção:** Se não tiveres contrato escrito, tens menos proteção legal. Pede sempre um contrato por escrito.',

  '## The Rental Agreement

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

> **Note:** Without a written contract, you have less legal protection. Always ask for a written contract.',

  '## Le Contrat de Location

Toute location doit être formalisée **par écrit**. Un accord verbal ne suffit pas pour vous protéger légalement.

### Ce qui doit figurer dans le contrat :
- Identification du propriétaire et du locataire
- Description du bien (adresse, fraction, superficie)
- Montant du loyer et date de paiement
- Durée du contrat
- Dépôt de garantie

### Enregistrement du contrat
Le contrat doit être **enregistré auprès des Finances** par le propriétaire.

> **Attention :** Sans contrat écrit, vous avez moins de protection juridique.'
),
(
  'direitos-basicos-inquilino',
  'direitos_inquilino',
  2,
  'Direitos Básicos do Inquilino',
  'Basic Tenant Rights',
  'Droits Fondamentaux du Locataire',
  '## Direitos Básicos do Inquilino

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
Podes recorrer ao **tribunal** ou ao **IHRU (Instituto da Habitação e da Reabilitação Urbana)**.',

  '## Basic Tenant Rights

### You have the right to:
- **Habitable housing** — the property must be safe and livable
- **Privacy** — landlord cannot enter without prior notice (minimum 24h)
- **Non-discrimination** — by nationality, religion, race or sexual orientation
- **Prior notice of eviction** — minimum 60 to 240 days
- **Automatic contract renewal** unless otherwise notified

### You cannot be evicted for:
- Having children
- Being of foreign nationality
- Reporting housing conditions to the municipality',

  '## Droits Fondamentaux du Locataire

### Vous avez le droit à :
- **Un logement en bon état** — le bien doit être habitable et sûr
- **La vie privée** — le propriétaire ne peut pas entrer sans préavis (minimum 24h)
- **La non-discrimination** — par nationalité, religion, race ou orientation sexuelle
- **Un préavis d''expulsion** — minimum 60 à 240 jours
- **Le renouvellement automatique** du contrat sauf avis contraire'
);

-- ============================================================
-- GUIDE ENTRIES — O que é Ilegal
-- ============================================================

insert into public.guide_entries
  (slug, category, order_index, title_pt, title_en, title_fr, content_pt, content_en, content_fr)
values
(
  'alojamento-ilegal',
  'o_que_e_ilegal',
  1,
  'O que é um Alojamento Ilegal',
  'What is Illegal Housing',
  'Qu''est-ce qu''un Logement Illégal',
  '## O que é um Alojamento Ilegal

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
Usa esta app para fazer uma denúncia segura e anónima, ou contacta diretamente a câmara municipal.',

  '## What is Illegal Housing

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
Use this app for a safe and anonymous report.',

  '## Qu''est-ce qu''un Logement Illégal

Un logement est **illégal** lorsque :
- Il n''a pas de **permis d''habitation** de la mairie
- C''est une **construction non autorisée**
- Il est utilisé à des fins autres que celles autorisées
- Il **dépasse la capacité** d''occupation prévue
- Il ne respecte pas les **normes minimales d''habitabilité**

### Comment signaler :
Utilisez cette application pour un signalement sûr et anonyme.'
),
(
  'condicoes-minimas-habitabilidade',
  'o_que_e_ilegal',
  2,
  'Condições Mínimas de Habitabilidade',
  'Minimum Habitability Standards',
  'Normes Minimales d''Habitabilité',
  '## Condições Mínimas de Habitabilidade

Em Portugal, a lei define condições mínimas que qualquer habitação deve cumprir:

### Estrutura e segurança:
- Paredes, teto e chão em bom estado (sem risco de colapso)
- Janelas e portas a funcionar
- Sem infiltrações de água graves

### Instalações essenciais:
- **Eletricidade** e **água corrente** potável
- **Casa de banho** com sanita, lavatório e chuveiro/banheira
- **Sistema de esgotos** ligado à rede pública ou fossa séptica
- **Aquecimento** ou possibilidade de o instalar

### Salubridade:
- **Luz natural** em pelo menos um compartimento
- **Ventilação** adequada
- Ausência de humidade excessiva

### Dimensões mínimas:
- Quarto: mínimo **8 m²** para uma pessoa, **12 m²** para duas
- Sala/estar: mínimo **10.5 m²**
- Cozinha: mínimo **6.5 m²**

> Se a tua habitação não cumpre algum destes requisitos, tens o direito de exigir reparações ao senhorio.',

  '## Minimum Habitability Standards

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
- Bedroom: minimum **8 m²** for one person
- Living room: minimum **10.5 m²**',

  '## Normes Minimales d''Habitabilité

La loi portugaise définit des conditions minimales que tout logement doit respecter :

### Structure et sécurité :
- Murs, plafond et sol en bon état
- Fenêtres et portes fonctionnelles
- Pas d''infiltration d''eau grave

### Installations essentielles :
- **Électricité** et **eau courante** potable
- **Salle de bain** avec toilettes, lavabo et douche
- **Égouts** connectés au réseau public'
);

-- ============================================================
-- GUIDE ENTRIES — Como Pedir Ajuda
-- ============================================================

insert into public.guide_entries
  (slug, category, order_index, title_pt, title_en, title_fr, content_pt, content_en, content_fr)
values
(
  'como-fazer-denuncia',
  'como_pedir_ajuda',
  1,
  'Como Fazer uma Denúncia',
  'How to Make a Report',
  'Comment Faire un Signalement',
  '## Como Fazer uma Denúncia

Tens várias formas de denunciar uma situação de habitação ilegal ou precária:

### 1. Através desta app (recomendado)
- Anónimo e seguro
- Com foto e localização GPS
- Acompanhamento do estado da denúncia

### 2. Câmara Municipal
- Pessoalmente no balcão de atendimento
- Por email ou formulário online
- Linhas de apoio ao cidadão

### 3. PSP / GNR
- Para situações de **risco imediato** ou crimes (exploração, tráfico)
- Linha de emergência: **112**
- Linha de apoio à vítima: **116 006**

### 4. Segurança Social
- Para situações de **vulnerabilidade social** (crianças, idosos)
- Linha Nacional de Emergência Social: **144**

### 5. IHRU
- Instituto da Habitação e da Reabilitação Urbana
- Para questões de **habitação pública ou subsidiada**
- ihru.pt

> **A tua denúncia pode salvar vidas.** Não precisas de provas concretas — uma suspeita fundamentada é suficiente para iniciar uma investigação.',

  '## How to Make a Report

You have several ways to report illegal or precarious housing:

### 1. Through this app (recommended)
- Anonymous and safe
- With photo and GPS location
- Status tracking

### 2. Municipality
- In person at the service counter
- By email or online form

### 3. Police (PSP/GNR)
- For **immediate risk** situations or crimes
- Emergency line: **112**
- Victim support line: **116 006**

### 4. Social Security
- For **social vulnerability** situations (children, elderly)
- National Social Emergency Line: **144**

> **Your report can save lives.** You don''t need concrete proof — a well-founded suspicion is enough to start an investigation.',

  '## Comment Faire un Signalement

Vous avez plusieurs moyens de signaler une situation de logement illégal ou précaire :

### 1. Via cette application (recommandé)
- Anonyme et sûr
- Avec photo et localisation GPS

### 2. Mairie
- En personne au guichet
- Par email ou formulaire en ligne

### 3. Police (PSP/GNR)
- Pour les situations de **risque immédiat**
- Numéro d''urgence : **112**
- Ligne d''aide aux victimes : **116 006**

### 4. Sécurité Sociale
- Ligne nationale d''urgence sociale : **144**'
);

-- ============================================================
-- GUIDE ENTRIES — Contactos Úteis
-- ============================================================

insert into public.guide_entries
  (slug, category, order_index, title_pt, title_en, title_fr, content_pt, content_en, content_fr)
values
(
  'contactos-uteis-nacionais',
  'contactos_uteis',
  1,
  'Contactos Nacionais',
  'National Contacts',
  'Contacts Nationaux',
  '## Contactos Nacionais

### Emergências
| Serviço | Contacto |
|---------|----------|
| Emergência geral | 112 |
| Apoio à vítima | 116 006 |
| Emergência social | 144 |
| SOS Racismo | 707 200 600 |

### Habitação e Direitos
| Entidade | Contacto |
|----------|----------|
| IHRU — Instituto da Habitação | ihru.pt / 218 929 200 |
| DECO — Defesa do Consumidor | deco.proteste.pt |
| Ordem dos Advogados (consulta gratuita) | oa.pt |
| Provedoria de Justiça | provedor-jus.pt / 213 924 000 |

### Apoio a Imigrantes
| Entidade | Contacto |
|----------|----------|
| AIMA — Agência para Integração, Migrações e Asilo | aima.gov.pt |
| SEF (processos anteriores) | 808 202 653 |
| SOS Imigrante | 808 257 257 |
| Linha de Apoio ao Refugiado | 210 110 010 |

### Segurança Social
| Serviço | Contacto |
|---------|----------|
| Linha Segurança Social | 300 502 502 |
| RSI (Rendimento Social de Inserção) | seg-social.pt |',

  '## National Contacts

### Emergencies
| Service | Contact |
|---------|---------|
| General emergency | 112 |
| Victim support | 116 006 |
| Social emergency | 144 |

### Housing and Rights
| Entity | Contact |
|--------|---------|
| IHRU — Housing Institute | ihru.pt / 218 929 200 |
| DECO — Consumer Defense | deco.proteste.pt |
| Bar Association (free consultation) | oa.pt |

### Support for Immigrants
| Entity | Contact |
|--------|---------|
| AIMA — Migration Agency | aima.gov.pt |
| SOS Immigrant | 808 257 257 |
| Refugee Support Line | 210 110 010 |',

  '## Contacts Nationaux

### Urgences
| Service | Contact |
|---------|---------|
| Urgence générale | 112 |
| Aide aux victimes | 116 006 |
| Urgence sociale | 144 |

### Logement et Droits
| Entité | Contact |
|--------|---------|
| IHRU — Institut du Logement | ihru.pt / 218 929 200 |
| DECO — Défense du Consommateur | deco.proteste.pt |

### Soutien aux Immigrants
| Entité | Contact |
|--------|---------|
| AIMA — Agence de Migration | aima.gov.pt |
| SOS Immigrant | 808 257 257 |'
);
