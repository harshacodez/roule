import { useMonopolyStore } from "@/stores/monopolyStore"

export interface MonopolyCard {
  name: string
  icon: string
  price?: number
  subtype?: string // 'city' | 'port' | 'company' | 'corner' | 'special' — empty means city
}

export interface DirectionCard {
  direction: 'top' | 'right' | 'bottom' | 'left' | 'corner'
  cards: MonopolyCard[]
}

export interface MonopolyTheme {
  name: string
  directions: DirectionCard[]
}

const defaultMonopolyTheme: MonopolyTheme = {
  name: 'default',
  directions: [
    {
      direction: 'top',
      cards: [
        { name: 'Joburg', icon: 'ZA', price: 60, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Cape Town', icon: 'ZA', price: 60, subtype: 'city' },
        { name: 'Income Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'DXB Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Sao Paulo', icon: 'BR', price: 100, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Salvador', icon: 'BR', price: 100, subtype: 'city' },
        { name: 'Rio', icon: 'BR', price: 120, subtype: 'city' },
      ],
    },
    {
      direction: 'right',
      cards: [
        { name: 'Chennai', icon: 'IN', price: 140, subtype: 'city' },
        { name: 'Gas Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Mumbai', icon: 'IN', price: 140, subtype: 'city' },
        { name: 'Delhi', icon: 'IN', price: 160, subtype: 'city' },
        { name: 'HND Airport', icon: 'property', price: 200, subtype: 'port' },

        { name: 'Brisbane', icon: 'AU', price: 180, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },

        { name: 'Melbourne', icon: 'AU', price: 180, subtype: 'city' },
        { name: 'Sydney', icon: 'AU', price: 200, subtype: 'city' },
      ],
    },
    {
      direction: 'bottom',
      cards: [
        { name: 'Munich', icon: 'DE', price: 220, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Frankfurt', icon: 'DE', price: 220, subtype: 'city' },
        { name: 'Berlin', icon: 'DE', price: 240, subtype: 'city' },
        { name: 'LAX Airport', icon: 'property', price: 200, subtype: 'port' },

        { name: 'Kyoto', icon: 'JP', price: 260, subtype: 'city' },
        { name: 'Osaka', icon: 'JP', price: 260, subtype: 'city' },
        { name: 'Water Company', icon: 'property', price: 150, subtype: 'company' },

        { name: 'Tokyo', icon: 'JP', price: 280, subtype: 'city' },
      ],
    },
    {
      direction: 'left',
      cards: [
        { name: 'Shenzhen', icon: 'CN', price: 300, subtype: 'city' },
        { name: 'Beijing', icon: 'CN', price: 300, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Shanghai', icon: 'CN', price: 320, subtype: 'city' },

        { name: 'LHR Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Los Angeles', icon: 'US', price: 350, subtype: 'city' },
        { name: 'Luxury Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'New York', icon: 'US', price: 400, subtype: 'city' },
      ],
    },
    {
      direction: 'corner',
      cards: [
        { name: 'GO', icon: 'corner', subtype: 'corner' },
        { name: 'Jail', icon: 'corner', subtype: 'corner' },
        { name: 'Vacation', icon: 'corner', subtype: 'corner' },
        { name: 'Go to jail', icon: 'corner', subtype: 'corner' },
      ],
    },
  ],
}

const ancientMonopolyTheme: MonopolyTheme = {
  name: 'ancient',
  directions: [
    {
      direction: 'top',
      cards: [
        { name: 'Cusco', icon: 'inca', price: 60, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Machu Picchu', icon: 'inca', price: 60, subtype: 'city' },
        { name: 'Income Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'DXB Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Tikal', icon: 'maya', price: 100, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Palenque', icon: 'maya', price: 100, subtype: 'city' },
        { name: 'Chichen Itza', icon: 'maya', price: 120, subtype: 'city' },
      ],
    },
    {
      direction: 'right',
      cards: [
        { name: 'Nineveh', icon: 'mesopotamia', price: 140, subtype: 'city' },
        { name: 'Gas Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Uruk', icon: 'mesopotamia', price: 140, subtype: 'city' },
        { name: 'Babylon', icon: 'mesopotamia', price: 160, subtype: 'city' },
        { name: 'HND Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Taxila', icon: 'mauryan', price: 180, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Nalanda', icon: 'mauryan', price: 180, subtype: 'city' },
        { name: 'Ujjain', icon: 'mauryan', price: 200, subtype: 'city' },
      ],
    },
    {
      direction: 'bottom',
      cards: [
        { name: "Chang'an", icon: 'han', price: 220, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Luoyang', icon: 'han', price: 220, subtype: 'city' },
        { name: 'Nanjing', icon: 'han', price: 240, subtype: 'city' },
        { name: 'LAX Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Ravenna', icon: 'roman', price: 260, subtype: 'city' },
        { name: 'Pompeii', icon: 'roman', price: 260, subtype: 'city' },
        { name: 'Water Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Rome', icon: 'roman', price: 280, subtype: 'city' },
      ],
    },
    {
      direction: 'left',
      cards: [
        { name: 'Memphis', icon: 'egyptian', price: 300, subtype: 'city' },
        { name: 'Thebes', icon: 'egyptian', price: 300, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Giza', icon: 'egyptian', price: 320, subtype: 'city' },
        { name: 'LHR Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Sparta', icon: 'greek', price: 350, subtype: 'city' },
        { name: 'Luxury Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'Athens', icon: 'greek', price: 400, subtype: 'city' },
      ],
    },
    {
      direction: 'corner',
      cards: [
        { name: 'GO', icon: 'corner', subtype: 'corner' },
        { name: 'Jail', icon: 'corner', subtype: 'corner' },
        { name: 'Vacation', icon: 'corner', subtype: 'corner' },
        { name: 'Go to jail', icon: 'corner', subtype: 'corner' },
      ],
    },
  ],
}

const spaceMonopolyTheme: MonopolyTheme = {
  name: 'space',
  directions: [
    {
      direction: 'top',
      cards: [
        { name: 'The Moon', icon: 'satellites', price: 60, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Ganymede', icon: 'satellites', price: 60, subtype: 'city' },
        { name: 'Income Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'DXB Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'The Earth', icon: 'inner_planets', price: 100, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Venus', icon: 'inner_planets', price: 100, subtype: 'city' },
        { name: 'Mars', icon: 'inner_planets', price: 120, subtype: 'city' },
      ],
    },
    {
      direction: 'right',
      cards: [
        { name: 'Jupiter', icon: 'outer_planets', price: 140, subtype: 'city' },
        { name: 'Gas Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Saturn', icon: 'outer_planets', price: 140, subtype: 'city' },
        { name: 'Neptune', icon: 'outer_planets', price: 160, subtype: 'city' },
        { name: 'HND Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'The Sun', icon: 'stars', price: 180, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Alpha Centauri', icon: 'stars', price: 180, subtype: 'city' },
        { name: 'Sirius', icon: 'stars', price: 200, subtype: 'city' },
      ],
    },
    {
      direction: 'bottom',
      cards: [
        { name: 'Pleiades', icon: 'star_clusters', price: 220, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Hercules', icon: 'star_clusters', price: 220, subtype: 'city' },
        { name: 'Omega Centauri', icon: 'star_clusters', price: 240, subtype: 'city' },
        { name: 'LAX Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'M87', icon: 'black_holes', price: 260, subtype: 'city' },
        { name: 'TON 618', icon: 'black_holes', price: 260, subtype: 'city' },
        { name: 'Water Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Phoenix A*', icon: 'black_holes', price: 280, subtype: 'city' },
      ],
    },
    {
      direction: 'left',
      cards: [
        { name: 'Crab Nebula', icon: 'nebulae', price: 300, subtype: 'city' },
        { name: 'Eagle Nebula', icon: 'nebulae', price: 300, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Orion Nebula', icon: 'nebulae', price: 320, subtype: 'city' },
        { name: 'LHR Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Andromeda', icon: 'galaxies', price: 350, subtype: 'city' },
        { name: 'Luxury Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'Milky Way', icon: 'galaxies', price: 400, subtype: 'city' },
      ],
    },
    {
      direction: 'corner',
      cards: [
        { name: 'GO', icon: 'corner', subtype: 'corner' },
        { name: 'Jail', icon: 'corner', subtype: 'corner' },
        { name: 'Vacation', icon: 'corner', subtype: 'corner' },
        { name: 'Go to jail', icon: 'corner', subtype: 'corner' },
      ],
    },
  ],
}

const natureMonopolyTheme: MonopolyTheme = {
  name: 'nature',
  directions: [
    {
      direction: 'top',
      cards: [
        { name: 'Black Forest', icon: 'forests', price: 60, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Amazon Forest', icon: 'forests', price: 60, subtype: 'city' },
        { name: 'Income Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'DXB Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Copper Canyon', icon: 'canyons', price: 100, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Antelope Canyon', icon: 'canyons', price: 100, subtype: 'city' },
        { name: 'Grand Canyon', icon: 'canyons', price: 120, subtype: 'city' },
      ],
    },
    {
      direction: 'right',
      cards: [
        { name: 'Gobi Desert', icon: 'deserts', price: 140, subtype: 'city' },
        { name: 'Gas Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Arabian Desert', icon: 'deserts', price: 140, subtype: 'city' },
        { name: 'Sahara Desert', icon: 'deserts', price: 160, subtype: 'city' },
        { name: 'HND Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Etna', icon: 'volcanoes', price: 180, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'St. Helens', icon: 'volcanoes', price: 180, subtype: 'city' },
        { name: 'Vesuvius', icon: 'volcanoes', price: 200, subtype: 'city' },
      ],
    },
    {
      direction: 'bottom',
      cards: [
        { name: 'Angel Falls', icon: 'waterfalls', price: 220, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Victoria Falls', icon: 'waterfalls', price: 220, subtype: 'city' },
        { name: 'Niagara Falls', icon: 'waterfalls', price: 240, subtype: 'city' },
        { name: 'LAX Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Maldives', icon: 'islands', price: 260, subtype: 'city' },
        { name: 'Bear Valley', icon: 'wildlife', price: 260, subtype: 'city' },
        { name: 'Water Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Hawaii', icon: 'islands', price: 280, subtype: 'city' },
      ],
    },
    {
      direction: 'left',
      cards: [
        { name: 'Indian Ocean', icon: 'oceans', price: 300, subtype: 'city' },
        { name: 'Atlantic Ocean', icon: 'oceans', price: 300, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Pacific Ocean', icon: 'oceans', price: 320, subtype: 'city' },
        { name: 'LHR Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Fuji', icon: 'mountains', price: 350, subtype: 'city' },
        { name: 'Luxury Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'Mount Everest', icon: 'mountains', price: 400, subtype: 'city' },
      ],
    },
    {
      direction: 'corner',
      cards: [
        { name: 'GO', icon: 'corner', subtype: 'corner' },
        { name: 'Jail', icon: 'corner', subtype: 'corner' },
        { name: 'Vacation', icon: 'corner', subtype: 'corner' },
        { name: 'Go to jail', icon: 'corner', subtype: 'corner' },
      ],
    },
  ],
}

const europeanMonopolyTheme: MonopolyTheme = {
  name: 'european',
  directions: [
    {
      direction: 'top',
      cards: [
        { name: 'Gothenburg', icon: 'SE', price: 60, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Stockholm', icon: 'SE', price: 60, subtype: 'city' },
        { name: 'Income Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'DXB Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Poznań', icon: 'PL', price: 100, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Kraków', icon: 'PL', price: 100, subtype: 'city' },
        { name: 'Warsaw', icon: 'PL', price: 120, subtype: 'city' },
      ],
    },
    {
      direction: 'right',
      cards: [
        { name: 'Valencia', icon: 'ES', price: 140, subtype: 'city' },
        { name: 'Gas Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Barcelona', icon: 'ES', price: 140, subtype: 'city' },
        { name: 'Madrid', icon: 'ES', price: 160, subtype: 'city' },
        { name: 'HND Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Naples', icon: 'IT', price: 180, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Milan', icon: 'IT', price: 180, subtype: 'city' },
        { name: 'Rome', icon: 'IT', price: 200, subtype: 'city' },
      ],
    },
    {
      direction: 'bottom',
      cards: [
        { name: 'Basel', icon: 'CH', price: 220, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Geneva', icon: 'CH', price: 220, subtype: 'city' },
        { name: 'Zurich', icon: 'CH', price: 240, subtype: 'city' },
        { name: 'LAX Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Liverpool', icon: 'GB', price: 260, subtype: 'city' },
        { name: 'Water Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Manchester', icon: 'GB', price: 150, subtype: 'city' },
        { name: 'London', icon: 'GB', price: 280, subtype: 'city' },
      ],
    },
    {
      direction: 'left',
      cards: [
        { name: 'Munich', icon: 'DE', price: 300, subtype: 'city' },
        { name: 'Hamburg', icon: 'DE', price: 300, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Berlin', icon: 'DE', price: 320, subtype: 'city' },
        { name: 'LHR Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Lyon', icon: 'FR', price: 350, subtype: 'city' },
        { name: 'Luxury Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'Paris', icon: 'FR', price: 400, subtype: 'city' },
      ],
    },
    {
      direction: 'corner',
      cards: [
        { name: 'GO', icon: 'corner', subtype: 'corner' },
        { name: 'Jail', icon: 'corner', subtype: 'corner' },
        { name: 'Vacation', icon: 'corner', subtype: 'corner' },
        { name: 'Go to jail', icon: 'corner', subtype: 'corner' },
      ],
    },
  ],
}

const americanMonopolyTheme: MonopolyTheme = {
  name: 'american',
  directions: [
    {
      direction: 'top',
      cards: [
        { name: 'Santiago', icon: 'CL', price: 60, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Puente Alto', icon: 'CL', price: 60, subtype: 'city' },
        { name: 'Income Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'DXB Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Cali', icon: 'CO', price: 100, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Medellín', icon: 'CO', price: 100, subtype: 'city' },
        { name: 'Bogotá', icon: 'CO', price: 120, subtype: 'city' },
      ],
    },
    {
      direction: 'right',
      cards: [
        { name: 'Rosario', icon: 'AR', price: 140, subtype: 'city' },
        { name: 'Gas Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Cordoba', icon: 'AR', price: 140, subtype: 'city' },
        { name: 'Buenos Aires', icon: 'AR', price: 160, subtype: 'city' },
        { name: 'HND Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Trujillo', icon: 'PE', price: 180, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Arequipa', icon: 'PE', price: 180, subtype: 'city' },
        { name: 'Lima', icon: 'PE', price: 200, subtype: 'city' },
      ],
    },
    {
      direction: 'bottom',
      cards: [
        { name: 'Puebla', icon: 'MX', price: 220, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Mexico City', icon: 'MX', price: 220, subtype: 'city' },
        { name: 'Guadalajara', icon: 'MX', price: 240, subtype: 'city' },
        { name: 'LAX Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Sao Paulo', icon: 'BR', price: 260, subtype: 'city' },
        { name: 'Water Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Rio', icon: 'BR', price: 150, subtype: 'city' },
        { name: 'Brasilia', icon: 'BR', price: 280, subtype: 'city' },
      ],
    },
    {
      direction: 'left',
      cards: [
        { name: 'Vancouver', icon: 'CA', price: 300, subtype: 'city' },
        { name: 'Montreal', icon: 'CA', price: 300, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Toronto', icon: 'CA', price: 320, subtype: 'city' },
        { name: 'LHR Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Los Angeles', icon: 'US', price: 350, subtype: 'city' },
        { name: 'Luxury Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'New York', icon: 'US', price: 400, subtype: 'city' },
      ],
    },
    {
      direction: 'corner',
      cards: [
        { name: 'GO', icon: 'corner', subtype: 'corner' },
        { name: 'Jail', icon: 'corner', subtype: 'corner' },
        { name: 'Vacation', icon: 'corner', subtype: 'corner' },
        { name: 'Go to jail', icon: 'corner', subtype: 'corner' },
      ],
    },
  ],
}

const africanMonopolyTheme: MonopolyTheme = {
  name: 'african',
  directions: [
    {
      direction: 'top',
      cards: [
        { name: 'Accra', icon: 'GH', price: 60, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Kumasi', icon: 'GH', price: 60, subtype: 'city' },
        { name: 'Income Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'DXB Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Mekele', icon: 'ET', price: 100, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Dire Dawa', icon: 'ET', price: 100, subtype: 'city' },
        { name: 'Addis Ababa', icon: 'ET', price: 120, subtype: 'city' },
      ],
    },
    {
      direction: 'right',
      cards: [
        { name: 'Nakuru', icon: 'KE', price: 140, subtype: 'city' },
        { name: 'Gas Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Mombasa', icon: 'KE', price: 140, subtype: 'city' },
        { name: 'Nairobi', icon: 'KE', price: 160, subtype: 'city' },
        { name: 'HND Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Fes', icon: 'MA', price: 180, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Rabat', icon: 'MA', price: 180, subtype: 'city' },
        { name: 'Casablanca', icon: 'MA', price: 200, subtype: 'city' },
      ],
    },
    {
      direction: 'bottom',
      cards: [
        { name: 'Constantine', icon: 'DZ', price: 220, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Oran', icon: 'DZ', price: 220, subtype: 'city' },
        { name: 'Algiers', icon: 'DZ', price: 240, subtype: 'city' },
        { name: 'LAX Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Ibadan', icon: 'NG', price: 260, subtype: 'city' },
        { name: 'Water Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Kano', icon: 'NG', price: 150, subtype: 'city' },
        { name: 'Lagos', icon: 'NG', price: 280, subtype: 'city' },
      ],
    },
    {
      direction: 'left',
      cards: [
        { name: 'Giza', icon: 'EG', price: 300, subtype: 'city' },
        { name: 'Alexandria', icon: 'EG', price: 300, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Cairo', icon: 'EG', price: 320, subtype: 'city' },
        { name: 'LHR Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Cape Town', icon: 'ZA', price: 350, subtype: 'city' },
        { name: 'Luxury Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'Joburg', icon: 'ZA', price: 400, subtype: 'city' },
      ],
    },
    {
      direction: 'corner',
      cards: [
        { name: 'GO', icon: 'corner', subtype: 'corner' },
        { name: 'Jail', icon: 'corner', subtype: 'corner' },
        { name: 'Vacation', icon: 'corner', subtype: 'corner' },
        { name: 'Go to jail', icon: 'corner', subtype: 'corner' },
      ],
    },
  ],
}

const asianMonopolyTheme: MonopolyTheme = {
  name: 'asian',
  directions: [
    {
      direction: 'top',
      cards: [
        { name: 'Riyadh', icon: 'SA', price: 60, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Jeddah', icon: 'SA', price: 60, subtype: 'city' },
        { name: 'Income Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'DXB Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Sharjah', icon: 'AE', price: 100, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Dubai', icon: 'AE', price: 100, subtype: 'city' },
        { name: 'Abu Dhabi', icon: 'AE', price: 120, subtype: 'city' },
      ],
    },
    {
      direction: 'right',
      cards: [
        { name: 'Bandung', icon: 'ID', price: 140, subtype: 'city' },
        { name: 'Gas Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Surabaya', icon: 'ID', price: 140, subtype: 'city' },
        { name: 'Jakarta', icon: 'ID', price: 160, subtype: 'city' },
        { name: 'HND Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Izmir', icon: 'TR', price: 180, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Ankara', icon: 'TR', price: 180, subtype: 'city' },
        { name: 'Istanbul', icon: 'TR', price: 200, subtype: 'city' },
      ],
    },
    {
      direction: 'bottom',
      cards: [
        { name: 'Hyderabad', icon: 'IN', price: 220, subtype: 'city' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Delhi', icon: 'IN', price: 220, subtype: 'city' },
        { name: 'Mumbai', icon: 'IN', price: 240, subtype: 'city' },
        { name: 'LAX Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Busan', icon: 'KR', price: 260, subtype: 'city' },
        { name: 'Water Company', icon: 'property', price: 150, subtype: 'company' },
        { name: 'Incheon', icon: 'KR', price: 150, subtype: 'city' },
        { name: 'Seoul', icon: 'KR', price: 280, subtype: 'city' },
      ],
    },
    {
      direction: 'left',
      cards: [
        { name: 'Shenzhen', icon: 'CN', price: 300, subtype: 'city' },
        { name: 'Beijing', icon: 'CN', price: 300, subtype: 'city' },
        { name: 'Surprise', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Shanghai', icon: 'CN', price: 320, subtype: 'city' },
        { name: 'LHR Airport', icon: 'property', price: 200, subtype: 'port' },
        { name: 'Treasure', icon: 'special', price: 0, subtype: 'special' },
        { name: 'Osaka', icon: 'JP', price: 350, subtype: 'city' },
        { name: 'Luxury Tax', icon: 'special', price: 0, subtype: 'tax' },
        { name: 'Tokyo', icon: 'JP', price: 400, subtype: 'city' },
      ],
    },
    {
      direction: 'corner',
      cards: [
        { name: 'GO', icon: 'corner', subtype: 'corner' },
        { name: 'Jail', icon: 'corner', subtype: 'corner' },
        { name: 'Vacation', icon: 'corner', subtype: 'corner' },
        { name: 'Go to jail', icon: 'corner', subtype: 'corner' },
      ],
    },
  ],
}

// Add new themes here; also add: backend data/monopolyThemeData.go Themes map and CustomizationDialog MONOPOLY_THEME_OPTIONS. Custom styling in board-components/monopoly/themes/ is optional (default styling used if omitted).
const themes: { [key: string]: MonopolyTheme } = {
  default: defaultMonopolyTheme,
  european: europeanMonopolyTheme,
  american: americanMonopolyTheme,
  african: africanMonopolyTheme,
  ancient: ancientMonopolyTheme,
  space: spaceMonopolyTheme,
  nature: natureMonopolyTheme,
  asian: asianMonopolyTheme,
}

/** Set of all built-in theme IDs. Any theme ID not in this set is a user-created custom theme. */
export const BUILT_IN_MONOPOLY_THEME_IDS = new Set(Object.keys(themes))

/** Custom themes loaded from backend (by theme id). Populated by loadCustomMonopolyTheme(). */
const customThemesCache: Record<string, MonopolyTheme> = {}

/** Resolve theme by id: built-in first, then custom cache, then default. */
function getResolvedTheme(themeName: string): MonopolyTheme {
  return themes[themeName] ?? customThemesCache[themeName] ?? defaultMonopolyTheme
}

/** Load a custom theme by id from the backend and store in cache. Call before using a custom theme id in PositionArranger etc. */
export async function loadCustomMonopolyTheme(themeId: string): Promise<boolean> {
  if (themes[themeId] || customThemesCache[themeId]) return true
  const { fetchMonopolyThemeById } = await import('@/api/monopolyThemes')
  const payload = await fetchMonopolyThemeById(themeId)
  if (!payload) return false
  const theme: MonopolyTheme = {
    name: payload.name,
    directions: payload.directions.map((d) => ({
      direction: d.direction as DirectionCard['direction'],
      cards: d.cards.map((c) => ({
        name: c.name,
        icon: c.icon,
        price: c.price,
        subtype: (c.subtype || 'city') as MonopolyCard['subtype'],
      })),
    })),
  }
  customThemesCache[themeId] = theme
  return true
}

/** Returns true if the theme exists and has card data (all directions with non-empty cards). */
function hasThemeCards(themeId: string): boolean {
  const theme = themes[themeId] ?? customThemesCache[themeId]
  if (!theme || !theme.directions?.length) return false
  const required = ['top', 'right', 'bottom', 'left', 'corner']
  for (const dir of required) {
    const dirCard = theme.directions.find((d) => d.direction === dir)
    if (!dirCard?.cards?.length) return false
  }
  return true
}

/** Theme ids that have card data in monopolyThemes (for UI dropdowns). */
function getThemeIdsWithCards(): string[] {
  return Object.keys(themes).filter((id) => hasThemeCards(id))
}

/** All buyable properties for a theme (position, name, price). Excludes corners and special (tax/surprise). */
function getBuyableProperties(themeName: string): { position: number; name: string; price: number }[] {
  const cards = PositionArranger(themeName)
  return cards
    .map((card, position) => ({ position, name: card.name ?? '', price: card.price ?? 0, subtype: card.subtype }))
    .filter(
      (c) =>
        c.price > 0 &&
        c.subtype !== 'corner' &&
        c.subtype !== 'special',
    )
    .map(({ position, name, price }) => ({ position, name, price }))
}

function getCardDataByDirection(
  direction: 'top' | 'right' | 'bottom' | 'left' | 'corner', themeName: string
): MonopolyCard[] {
  const theme = getResolvedTheme(themeName)
  switch (direction) {
    case 'top':
      return theme.directions.find((d: DirectionCard) => d.direction === 'top')?.cards || []
    case 'right':
      return theme.directions.find((d: DirectionCard) => d.direction === 'right')?.cards || []
    case 'bottom':
      return theme.directions.find((d: DirectionCard) => d.direction === 'bottom')?.cards || []
    case 'left':
      return theme.directions.find((d: DirectionCard) => d.direction === 'left')?.cards || []
    case 'corner':
      return theme.directions.find((d: DirectionCard) => d.direction === 'corner')?.cards || []
  }
}


function PositionArranger(themeName: string): MonopolyCard[] {
  const theme = getResolvedTheme(themeName)
  const cornerCards = theme.directions.find((d) => d.direction === 'corner')?.cards ?? []

  const correctPositions: MonopolyCard[] = [];

  correctPositions.push(cornerCards.find((c) => c.name === 'GO')!);
  correctPositions.push(...getCardDataByDirection('top', themeName));
  correctPositions.push(cornerCards.find((c) => c.name === 'Jail')!);

  correctPositions.push(...getCardDataByDirection('right', themeName));
  correctPositions.push(cornerCards.find((c) => c.name === 'Vacation')!);
  correctPositions.push(...getCardDataByDirection('bottom', themeName));
  correctPositions.push(cornerCards.find((c) => c.name === 'Go to jail')!);
  correctPositions.push(...getCardDataByDirection('left', themeName));
  return correctPositions;
}

function getPriceByPosition(position: number, theme: string): number {
  const cards = PositionArranger(theme)
  if (position < 0 || position >= cards.length) return 0
  return cards[position].price ?? 0
}

function checkBuyable(position: number, theme: string): boolean {
  const players = useMonopolyStore.getState().monopolyPlayers
  return checkBuyableWithPlayers(position, theme, players)
}

/** Theme-agnostic: pass players for reactive selectors (avoids getState() in render). */
function checkBuyableWithPlayers(
  position: number,
  theme: string,
  players: { owns?: number[] }[]
): boolean {
  const cards = PositionArranger(theme)
  if (position < 0 || position >= cards.length) return false
  let result = cards[position].icon !== "corner" && cards[position].icon !== "special"
  for (const player of players) {
    const owns = player.owns || []
    if (owns.includes(position)) {
      result = false
      break
    }
  }
  return result
}

function getCardDetails(position: number, theme: string): { price: number, icon: string, name: string, subtype: string } {
  const cards = PositionArranger(theme);
  for (let i = 0; i < cards.length; i++) {
    if (i == position) {
      return { price: cards[i].price ?? 0, icon: cards[i].icon ?? "", name: cards[i].name ?? "", subtype: getCardSubtype(cards[i]) };
    }
  }
  return { price: 0, icon: "", name: "", subtype: "city" };
}

/**
 * Returns a theme-specific display name for a canonical Monopoly card name.
 * This is FRONTEND-ONLY: it never changes backend data or game logic, it just
 * swaps labels/icons text for UI (board tiles, logs, etc).
 *
 * Example for the "ancient" theme: airports → shipping ports; utilities/taxes → Royal Mint, Temple Offering, etc.
 * Example for the "nature" theme: airports → flyways; Income Tax → Carbon Tax; Luxury Tax → Eco Tax; Gas → Solar Farms; Water → Coal Mine.
 * Example for the "space" theme: airports → wormholes (Alpha(α) Wormhole, Beta(β) Wormhole, etc.); Income Tax → Entropy Tax; Luxury Tax → Oxygen Tax; Gas → Rocket Company; Water → Satellite Company.
 * Continent themes (european, american, african, asian): only airport codes change to top 4 airports of that continent (e.g. European → LHR, CDG, AMS, FRA). No image or other changes.
 */
/** Board order: 1st port = DXB slot (top), 2nd = HND (right), 3rd = LAX (bottom), 4th = LHR (left). Top 4 airports per continent by traffic/recognition. */
const CONTINENT_AIRPORT_CODES: Record<string, readonly [string, string, string, string]> = {
  european: ['LHR', 'CDG', 'AMS', 'FRA'],   // London, Paris, Amsterdam, Frankfurt
  american: ['ATL', 'LAX', 'ORD', 'DFW'],   // Atlanta, Los Angeles, Chicago, Dallas
  african: ['JNB', 'CAI', 'ADD', 'NBO'],    // Johannesburg, Cairo, Addis Ababa, Nairobi
  asian: ['DXB', 'HND', 'PEK', 'ICN'],      // Dubai, Tokyo Haneda, Beijing, Seoul Incheon
}

function getThemedDisplayNameForName(theme: string, rawName: string): string {
  const base = rawName ?? ""
  if (!base) return base


  if (theme === 'ancient') {
    // Airports → shipping ports (top, right, bottom, left)
    if (base === 'DXB Airport') return 'Alexandria'
    if (base === 'HND Airport') return 'Piraeus'
    if (base === 'LAX Airport') return 'Ostia Antica'
    if (base === 'LHR Airport') return 'Carthage'

    // Taxes
    if (base === 'Income Tax') return 'Royal Tax'
    if (base === 'Luxury Tax') return 'Temple Offering'

    // Utilities / companies
    if (base === 'Gas Company') return 'Armory'
    if (base === 'Water Company') return 'Royal Mint'
  }

  if (theme === 'nature') {
    // Airports → flyways (top, right, bottom, left)
    if (base === 'DXB Airport') return 'Atlantic Flyway'
    if (base === 'HND Airport') return 'Pacific Flyway'
    if (base === 'LAX Airport') return 'Central Flyway'
    if (base === 'LHR Airport') return 'Asian Flyway'

    // Taxes
    if (base === 'Income Tax') return 'Carbon Tax'
    if (base === 'Luxury Tax') return 'Eco Tax'

    // Utilities / companies
    if (base === 'Gas Company') return 'Solar Farms'
    if (base === 'Water Company') return 'Coal Mine'
  }

  if (theme === 'space') {
    // Airports → wormholes (top, right, bottom, left) — full names with Greek letter beside name
    if (base === 'DXB Airport') return 'Alpha(α) Wormhole'
    if (base === 'HND Airport') return 'Beta(β) Wormhole'
    if (base === 'LAX Airport') return 'Gamma(γ) Wormhole'
    if (base === 'LHR Airport') return 'Delta(δ) Wormhole'

    // Taxes
    if (base === 'Income Tax') return 'Entropy Tax'
    if (base === 'Luxury Tax') return 'Oxygen Tax'

    // Utilities / companies
    if (base === 'Gas Company') return 'Rocket Company'
    if (base === 'Water Company') return 'Satellite Company'
  }

  // Continent themes: show top 4 airport codes of that continent (display only, no image changes)
  const continentCodes = CONTINENT_AIRPORT_CODES[theme]
  if (continentCodes) {
    if (base === 'DXB Airport') return `${continentCodes[0]} Airport`
    if (base === 'HND Airport') return `${continentCodes[1]} Airport`
    if (base === 'LAX Airport') return `${continentCodes[2]} Airport`
    if (base === 'LHR Airport') return `${continentCodes[3]} Airport`
  }

  return base
}

// Set icon → image filename for nature/ancient/space (used in property list and card thumbnails; 1:1 display).
const NATURE_SET_ICON_IMAGES: Record<string, string> = {
  forests: 'forests_icon.webp',
  canyons: 'canyons_icon.webp',
  deserts: 'deserts_icon.webp',
  volcanoes: 'volcano_icon.webp',
  waterfalls: 'waterfalls_icon.webp',
  islands: 'islands_icon.webp',
  oceans: 'oceans_icon.webp',
  mountains: 'mountains_icon.webp',
  wildlife: 'forests_icon.webp', // fallback; no dedicated wildlife asset
}
const ANCIENT_SET_ICON_IMAGES: Record<string, string> = {
  inca: 'inca_icon.webp',
  maya: 'maya_icon.webp',
  mesopotamia: 'mesopotomia_icon.webp',
  mauryan: 'mauryan_icon.webp',
  han: 'han_icon.webp',
  greek: 'greek_icon.webp',
  egyptian: 'egyptian_icon.webp',
  roman: 'roman_icon.webp',
}
const SPACE_SET_ICON_IMAGES: Record<string, string> = {
  satellites: 'satellites_icon.webp',
  inner_planets: 'inner_planets.webp',
  outer_planets: 'outer_planets.webp',
  stars: 'stars_icon.webp',
  nebulae: 'nebulae_icon.webp',
  galaxies: 'galaxies_icon.webp',
  phenomena: 'starClusters_icon.webp',
  deep_space: 'blackHoles_icon.webp',
  star_clusters: 'starClusters_icon.webp',
  black_holes: 'blackHoles_icon.webp',
  telescopes: 'starClusters_icon.webp',
}

/**
 * Returns the theme-specific image URL for a property/tax/special card, or null if the theme
 * uses default images. For nature/ancient/space city cards, pass optional icon (set key) to get
 * the set's card image in 1:1 ratio. Ancient: /themes/monopoly/ancient/*.webp. Nature: .../nature/*.webp. Space: .../space/*.webp.
 * Frontend-only; does not change backend or game data.
 */
function getThemedPropertyImageUrl(
  theme: string,
  rawName: string,
  subtype: string,
  setIcon?: string
): string | null {
  const name = rawName ?? ''


  if (theme === 'ancient') {
    if (subtype === 'port') return '/themes/monopoly/ancient/port.webp'
    if (subtype === 'company') {
      if (name === 'Gas Company') return '/themes/monopoly/ancient/armory.webp'
      if (name === 'Water Company') return '/themes/monopoly/ancient/royalmint.webp'
      return null
    }
    if (subtype === 'tax') {
      if (name === 'Income Tax') return '/themes/monopoly/ancient/royal_tax.webp'
      if (name === 'Luxury Tax') return '/themes/monopoly/ancient/temple_offering.webp'
      return '/themes/monopoly/ancient/royal_tax.webp'
    }
    if (subtype === 'city' && setIcon && ANCIENT_SET_ICON_IMAGES[setIcon]) {
      return `/themes/monopoly/ancient/${ANCIENT_SET_ICON_IMAGES[setIcon]}`
    }
    return null
  }

  if (theme === 'nature') {
    if (subtype === 'port') return '/themes/monopoly/nature/flyways.webp'
    if (subtype === 'company') {
      if (name === 'Gas Company') return '/themes/monopoly/nature/solar_farm.webp'
      if (name === 'Water Company') return '/themes/monopoly/nature/coal_mine.webp'
      return null
    }
    if (subtype === 'tax') {
      if (name === 'Income Tax') return '/themes/monopoly/nature/carbon_tax.webp'
      if (name === 'Luxury Tax') return '/themes/monopoly/nature/eco_tax.webp'
      return '/themes/monopoly/nature/carbon_tax.webp'
    }
    if (subtype === 'city' && setIcon && NATURE_SET_ICON_IMAGES[setIcon]) {
      return `/themes/monopoly/nature/${NATURE_SET_ICON_IMAGES[setIcon]}`
    }
    return null
  }

  if (theme === 'space') {
    if (subtype === 'port') return '/themes/monopoly/space/wormhole.webp'
    if (subtype === 'company') {
      if (name === 'Gas Company') return '/themes/monopoly/space/rocket_company.webp'
      if (name === 'Water Company') return '/themes/monopoly/space/satellite_company.webp'
      return null
    }
    if (subtype === 'tax') {
      if (name === 'Income Tax') return '/themes/monopoly/space/entropy_tax.webp'
      if (name === 'Luxury Tax') return '/themes/monopoly/space/oxygen_tax.webp'
      return '/themes/monopoly/space/entropy_tax.webp'
    }
    if (subtype === 'city' && setIcon && SPACE_SET_ICON_IMAGES[setIcon]) {
      return `/themes/monopoly/space/${SPACE_SET_ICON_IMAGES[setIcon]}`
    }
    return null
  }

  return null
}

/** Returns the card's subtype. Empty subtype means city. No name-based checks. */
function getCardSubtype(card: { subtype?: string }): string {
  if (card.subtype != null && card.subtype !== "") {
    return card.subtype;
  }
  return "city";
}

/** ISO 3166-1 alpha-2 country code → full country name (for set badge in card popover). */
const COUNTRY_SET_NAMES: Record<string, string> = {
  // Default theme
  ZA: 'South Africa',
  BR: 'Brazil',
  IN: 'India',
  AU: 'Australia',
  DE: 'Germany',
  JP: 'Japan',
  CN: 'China',
  US: 'United States',
  // European theme
  PL: 'Poland',
  SE: 'Sweden',
  FR: 'France',
  ES: 'Spain',
  IT: 'Italy',
  GB: 'United Kingdom',
  CH: 'Switzerland',
  NL: 'Netherlands',
  BE: 'Belgium',
  AT: 'Austria',
  PT: 'Portugal',
  IE: 'Ireland',
  GR: 'Greece',
  CZ: 'Czech Republic',
  HU: 'Hungary',
  RO: 'Romania',
  TR: 'Turkey',
  RU: 'Russia',
  UA: 'Ukraine',
  NO: 'Norway',
  DK: 'Denmark',
  FI: 'Finland',
  // American theme / other
  CA: 'Canada',
  MX: 'Mexico',
  AR: 'Argentina',
  CL: 'Chile',
  CO: 'Colombia',
  PE: 'Peru',
  // African theme
  GH: 'Ghana',
  ET: 'Ethiopia',
  KE: 'Kenya',
  MA: 'Morocco',
  DZ: 'Algeria',
  NG: 'Nigeria',
  EG: 'Egypt',
}

/** Icon/slug to display set name for non-default themes (ancient, space, nature). */
const THEME_SET_NAMES: Record<string, string> = {
  inca: 'Inca Empire',
  maya: 'Maya Civilization',
  mesopotamia: 'Mesopotamia',
  mauryan: 'Mauryan Empire',
  han: 'Han Dynasty',
  roman: 'Roman Empire',
  egyptian: 'Ancient Egypt',
  greek: 'Ancient Greece',
  satellites: 'Satellites & Stations',
  inner_planets: 'Inner Planets',
  outer_planets: 'Outer Planets',
  stars: 'Stars',
  nebulae: 'Nebulae',
  galaxies: 'Galaxies',
  phenomena: 'Cosmic Phenomena',
  deep_space: 'Deep Space',
  telescopes: 'Telescopes & Observatories',
  forests: 'Forests',
  canyons: 'Canyons',
  deserts: 'Deserts',
  volcanoes: 'Volcanoes',
  waterfalls: 'Waterfalls',
  islands: 'Islands',
  oceans: 'Oceans',
  mountains: 'Mountains',
  wildlife: 'Wildlife',
}

/**
 * Theme-specific overrides for the "set" label in the card popover (client-side only).
 * Default and continent themes use "Airports"; nature "Flyways", space "Wormholes"; ancient keeps "Ports".
 */
export const THEME_SET_NAME_OVERRIDES: Record<string, { port?: string; company?: string }> = {
  default: { port: 'Airports' },
  european: { port: 'Airports' },
  american: { port: 'Airports' },
  african: { port: 'Airports' },
  asian: { port: 'Airports' },
  nature: { port: 'Flyways' },
  space: { port: 'Wormholes' },
}

/**
 * Returns a human-readable "set" (color group) name for the card.
 * Used in card popover to show which set/group the property belongs to.
 * @param theme - Optional theme id; when set, THEME_SET_NAME_OVERRIDES are applied.
 */
function getSetDisplayName(card: { icon?: string; subtype?: string }, theme?: string): string {
  const subtype = getCardSubtype(card)
  const overrides = theme ? THEME_SET_NAME_OVERRIDES[theme] : THEME_SET_NAME_OVERRIDES['default']
  if (subtype === 'port') return overrides?.port ?? 'Ports'
  if (subtype === 'company') return overrides?.company ?? 'Companies'
  const icon = (card.icon ?? '').trim()
  if (!icon || icon === 'special' || icon === 'corner' || icon === 'property') return ''
  if (COUNTRY_SET_NAMES[icon]) return COUNTRY_SET_NAMES[icon]
  if (THEME_SET_NAMES[icon]) return THEME_SET_NAMES[icon]
  return icon.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
}

/** Singular form of port set name for "X Rent" and "each x owned" (e.g. Airports → Airport, Flyways → Flyway). */
const PORT_SET_SINGULAR: Record<string, string> = {
  Airports: 'Airport',
  Flyways: 'Flyway',
  Wormholes: 'Wormhole',
  Ports: 'Port',
  'Private Strips': 'Private Strip',
}

/**
 * Returns theme-aware labels for the port/airport rent section in the card popover.
 * Use for default and continent themes (Airport Rent) and others (Flyway Rent, Wormhole Rent, Port Rent).
 */
function getPortRentLabels(themeId?: string): { rentLabel: string; doublesText: string } {
  const setName = THEME_SET_NAME_OVERRIDES[themeId ?? 'default']?.port ?? 'Ports'
  const singular = PORT_SET_SINGULAR[setName] ?? setName.replace(/s$/, '')
  const singularLower = singular.toLowerCase()
  return {
    rentLabel: `${singular} Rent`,
    doublesText: `Rent doubles with each ${singularLower} owned`,
  }
}

function GetSpecialCards(theme: string): MonopolyCard[] {
  const cards = PositionArranger(theme);
  return cards.filter((c) => c.icon === "special");
}

function GetCornerCards(theme: string): MonopolyCard[] {
  const cards = PositionArranger(theme);
  return cards.filter((c) => c.icon === "corner");
}

function GetJailPosition(theme: string): number {
  const cards = PositionArranger(theme);
  return cards.findIndex((c) => c.name === 'Jail');
}

/** Position index of the "Go to jail" corner (token passes through here before going to Jail). */
function GetGoToJailPosition(theme: string): number {
  const cards = PositionArranger(theme);
  return cards.findIndex((c) => c.name === 'Go to jail');
}

/**
 * Returns the ordered list of board positions from `from` to `to` for token animation.
 * Handles forward wrap (e.g. 39 -> 0), backward wrap, and "Go to Jail" (walk to Go to Jail square then to Jail).
 */
function getPositionPath(
  from: number,
  to: number,
  theme: string
): number[] {
  const cards = PositionArranger(theme);
  const boardSize = cards.length;
  if (boardSize === 0) return [from];
  const jailPosition = GetJailPosition(theme);
  const goToJailPosition = GetGoToJailPosition(theme);
  if (jailPosition < 0 || goToJailPosition < 0) {
    // Fallback: simple forward path if corner indices missing
    const path: number[] = [];
    const steps = (to - from + boardSize) % boardSize;
    for (let i = 0; i <= steps; i++) path.push((from + i) % boardSize);
    return path.length > 0 ? path : [from];
  }

  if (from === to) return [from];

  // Go to Jail: walk from current to "Go to jail" (30), then to Jail (10)
  if (to === jailPosition && from !== jailPosition) {
    const toGoToJail = getForwardPath(from, goToJailPosition, boardSize);
    const toJail = getBackwardPath(goToJailPosition, jailPosition, boardSize);
    return [...toGoToJail, ...toJail.slice(1)];
  }

  const forwardSteps = (to - from + boardSize) % boardSize;
  const backwardSteps = (from - to + boardSize) % boardSize;

  if (forwardSteps <= backwardSteps) {
    return getForwardPath(from, to, boardSize);
  }
  return getBackwardPath(from, to, boardSize);
}

function getForwardPath(from: number, to: number, boardSize: number): number[] {
  const path: number[] = [];
  let pos = from;
  while (true) {
    path.push(pos);
    if (pos === to) break;
    pos = (pos + 1) % boardSize;
  }
  return path;
}

function getBackwardPath(from: number, to: number, boardSize: number): number[] {
  const path: number[] = [];
  let pos = from;
  while (true) {
    path.push(pos);
    if (pos === to) break;
    pos = (pos - 1 + boardSize) % boardSize;
  }
  return path;
}

export { defaultMonopolyTheme, getCardDataByDirection, PositionArranger, getPriceByPosition, checkBuyable, checkBuyableWithPlayers, getCardDetails, getCardSubtype, getSetDisplayName, getPortRentLabels, GetSpecialCards, GetCornerCards, GetJailPosition, GetGoToJailPosition, getPositionPath, hasThemeCards, getThemeIdsWithCards, getBuyableProperties, getThemedDisplayNameForName, getThemedPropertyImageUrl }
