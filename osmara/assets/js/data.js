/* ==========================================================================
   Osmara - data.js
   Everything you are likely to change lives in this one file:
   the currency, the tax rate, the booking extras and the list of rooms.
   Save the file and refresh the page to see your change.
   ========================================================================== */

var OSMARA = {

  /* Currency symbol shown before every price */
  currency: "$",

  /* Taxes and service charge added on the booking page (0.12 means 12%) */
  taxRate: 0.12,

  /* The longest stay the booking form accepts, in nights */
  maxNights: 30,

  /* Optional extras on the booking page.
     per: "stay"        = charged once
     per: "guest-night" = charged for every guest, every night */
  extras: [
    { id: "boat",      name: "Return boat transfer",      note: "From the airport jetty and back", price: 60, per: "stay" },
    { id: "breakfast", name: "Breakfast for every guest", note: "Served on the beach deck",        price: 18, per: "guest-night" }
  ],

  /* The rooms. Copy one block to add a room, delete a block to remove one.
     id      : short name used in links (letters and dashes only, no spaces)
     price   : price for one night
     photos  : file names inside assets/img/ (the first one is the main photo) */
  rooms: [
    {
      id: "garden-room",
      name: "Garden Room",
      price: 180,
      guests: 2,
      size: "32 m²",
      bed: "King bed",
      view: "Garden view",
      summary: "A quiet room set back among the frangipani trees, two minutes from the beach.",
      text: "The Garden Rooms sit behind the palm line, away from the jetty and the restaurant. Each one opens onto a shaded terrace with two chairs and an outdoor rinse shower for sandy feet.",
      photos: ["room-garden.jpg", "room-detail.jpg", "bath.jpg"],
      amenities: ["Shaded private terrace", "Outdoor rinse shower", "Air conditioning and ceiling fan", "Rain shower", "Coffee and tea tray", "Free Wi-Fi"]
    },
    {
      id: "ocean-room",
      name: "Ocean Room",
      price: 240,
      guests: 2,
      size: "38 m²",
      bed: "King bed",
      view: "Sea view balcony",
      summary: "First-floor room with a balcony that looks straight out over the lagoon.",
      text: "Ocean Rooms are on the upper floor of the main house, so the balcony clears the palms and faces the water. Leave the doors open at night and you fall asleep to the reef.",
      photos: ["room-ocean.jpg", "room-detail.jpg", "bath.jpg"],
      amenities: ["Balcony facing the lagoon", "Writing desk", "Air conditioning and ceiling fan", "Rain shower", "Coffee and tea tray", "Free Wi-Fi"]
    },
    {
      id: "palm-loft",
      name: "Palm Loft",
      price: 290,
      guests: 3,
      size: "46 m²",
      bed: "King bed and a day bed",
      view: "Palm grove view",
      summary: "A bright corner loft with glass on two sides and room for a third guest.",
      text: "The Palm Lofts take the corners of the main house. Glass on two sides fills them with morning light, and the day bed by the window turns into a third bed in a few minutes.",
      photos: ["room-loft.jpg", "room-detail.jpg", "bath.jpg"],
      amenities: ["Corner windows on two sides", "Day bed for a third guest", "Fruit bowl refilled daily", "Air conditioning", "Rain shower", "Free Wi-Fi"]
    },
    {
      id: "lagoon-suite",
      name: "Lagoon Suite",
      price: 380,
      guests: 4,
      size: "64 m²",
      bed: "King bed and a sofa bed",
      view: "Lagoon view",
      summary: "A separate sitting room, a deep bath and breakfast brought to the bed.",
      text: "The suites have a sitting room with a sofa bed, which makes them the easy choice for a family of four. Breakfast is included and is brought to the room at whatever hour you ask for it.",
      photos: ["room-suite.jpg", "bath.jpg", "breakfast-basket.jpg"],
      amenities: ["Separate sitting room", "Freestanding bath", "Breakfast in the room, included", "Sofa bed for two children", "Air conditioning", "Free Wi-Fi"]
    },
    {
      id: "beach-villa",
      name: "Beach Villa",
      price: 520,
      guests: 4,
      size: "90 m²",
      bed: "King bed and two singles",
      view: "Directly on the beach",
      summary: "A timber villa with louvred doors that open straight onto the sand.",
      text: "The Beach Villas are built from local timber, with louvred doors on the sea side. Step off the deck and you are on the sand; the water is twenty steps further.",
      photos: ["room-villa.jpg", "beach.jpg", "bath.jpg"],
      amenities: ["Private deck on the sand", "Two sun loungers and an umbrella", "Second bedroom with two singles", "Outdoor shower", "Air conditioning and ceiling fan", "Free Wi-Fi"]
    },
    {
      id: "sunset-pool-villa",
      name: "Sunset Pool Villa",
      price: 740,
      guests: 4,
      size: "140 m²",
      bed: "King bed and a twin room",
      view: "West-facing, private pool",
      summary: "The largest villa on the island, with its own pool on the sunset side.",
      text: "There are only three Sunset Pool Villas, all on the west shore. Each has a ten-metre pool that runs along the deck, a living room that opens on three sides, and a host who looks after the villa.",
      photos: ["hero.jpg", "room-villa.jpg", "bath.jpg"],
      amenities: ["Private ten-metre pool", "Villa host", "Living room open on three sides", "Outdoor dining table", "Boat transfer included", "Free Wi-Fi"]
    }
  ]
};
