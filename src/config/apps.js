/* ==========================================================================
   THE APPLICATION REGISTRY
   --------------------------------------------------------------------------
   This is the one file you edit to add, rename, replace or remove a
   destination. Nothing else in the project needs to change.

   Fields
     id           Unique, stable, kebab-case. Saved preferences key off this.
     name         Display name.
     tagline      One short line shown under the name.
     description  Longer text (used as the door's tooltip / future detail view).
     url          Where the door leads. null = "not hung yet" (door renders,
                  but is gently inert). Absolute (https://…) or relative.
     icon         { glyph: 'compass' }  one of the built-in glyphs, or
                  { src: 'assets/icons/thing.svg', glyph: 'compass' }
                  src is tried first; glyph (then a monogram) is the fallback.
     badge        Optional label shown on the card instead of the stage, e.g. 'Coming Soon'.
     image        Optional photo for the card, e.g. 'assets/art/home-base.jpg'.
                  If missing or it fails to load, the painted scene is used.
     motif        Key of the painted scene (see src/ui/art.js).
     accent       Hex colour that gives the door its identity.
     order        Default display order (lower first). Users can reorder.
     status       active | in-development | want-to-build | fun-ideas
                  | on-hold | archived        (see src/config/lifecycle.js)
     visibility   'visible' | 'hidden'  (hidden = never rendered)
     favorite     Default favourite state. Users can override.
     launch       'same' | 'new'  default tab behaviour. Users can override.
     meta         Free-form object. Ignored today; reserved for future
                  integrations (health checks, deep links, previews…).

   URLs: the ones below are intentionally null. Replace each with the real
   address of the deployed app. Never leave a guessed address in here.
   ========================================================================== */
(function (FP) {
  var C = (FP.config = FP.config || {});

  C.apps = [
    {
      id: 'home-base',
      name: 'Home Base',
      tagline: 'Our family life, plans, recipes, outings, and more',
      description:
        'Family organization, planning, recipes, outings and shared experiences.',
      url: 'https://jessica-langis.github.io/Family-Hub/',
      image: 'assets/art/home-base.webp',
      icon: { glyph: 'people' },
      motif: 'hearth',
      accent: '#c8742f',
      order: 10,
      status: 'active',
      visibility: 'visible',
      favorite: true,
      launch: 'same'
    },
    {
      id: 'wayfinder',
      name: 'Wayfinder',
      tagline: 'Explore interests, set new directions, and rediscover what you love',
      description:
        'Personal discovery: rediscovering interests, hobbies and personal fulfillment.',
      url: 'https://jessica-langis.github.io/Wayfinder/',
      image: 'assets/art/wayfinder.webp',
      icon: { glyph: 'compass' },
      motif: 'wayfinder',
      accent: '#8a6a2a',
      order: 20,
      status: 'active',
      visibility: 'visible',
      favorite: true,
      launch: 'same'
    },
    {
      id: 'prosper',
      name: 'Prosper',
      tagline: '',
      description: 'Open Prosper',
      url: 'https://what-if-we-did.github.io/prosper/',
      image: 'assets/art/prosper.webp',
      icon: { glyph: 'leaf' },
      motif: 'lookout',
      accent: '#42755b',
      order: 25,
      status: 'active',
      visibility: 'visible',
      favorite: false,
      launch: 'same'
    },
    {
      id: 'living-world',
      name: 'Elsewhere',
      tagline: 'A living, evolving natural world to observe, explore, and unwind',
      description:
        'An immersive, evolving wildlife and nature simulation. In development and merging; final name pending.',
      url: 'https://jessica-langis.github.io/Everloom/',
      image: 'assets/art/elsewhere.webp',
      icon: { glyph: 'mountains' },
      motif: 'world',
      accent: '#5f7a34',
      order: 30,
      status: 'in-development',
      visibility: 'visible',
      favorite: false,
      launch: 'same'
    },
    {
      id: 'ripple',
      name: 'Ripple',
      tagline: 'Change one thing and see what happens',
      description:
        'An interactive reality experiment engine: manipulate variables, explore possibilities and observe the consequences through realistic simulations.',
      url: null,
      badge: 'Coming Soon',
      image: 'assets/art/ripple.webp',
      icon: { glyph: 'ripple' },
      motif: 'ripple',
      accent: '#7186f0',
      order: 40,
      status: 'want-to-build',
      visibility: 'visible',
      favorite: false,
      launch: 'same'
    }
  ];
})((window.FrontPorch = window.FrontPorch || {}));
