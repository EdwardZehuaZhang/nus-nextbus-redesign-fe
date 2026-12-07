import type { PopularSearchItem } from './types';

export const popularSearches: PopularSearchItem[] = [
  {
    id: '1',
    title: 'UTown\n#NUS Sign',
    image: require('../../../assets/images/utown-nus-sign.png'),
  },
  {
    id: '2',
    title: 'Lee Kong Chian Natural History Museum',
    image: require('../../../assets/images/lee-kong-chian-natural-history-museum.png'),
  },
  {
    id: '3',
    title: 'UTown Infinite Pool',
    image: require('../../../assets/images/utown-infinity-pool.png'),
  },
  {
    id: '4',
    title: 'Science Library',
    image: require('../../../assets/images/medicine-science-library.jpg'),
    destinationLat: '1.2959',
    destinationLng: '103.7810',
  },
  {
    id: '5',
    title: 'Kent Ridge MRT',
    image: require('../../../assets/images/kent-ridge-mrt.jpg'),
  },
  {
    id: '6',
    title: 'Central Library',
    image: require('../../../assets/images/central-library.png'),
  },
  {
    id: '7',
    title: 'Law Library',
    image: require('../../../assets/images/law-library.jpg'),
    destinationLat: '1.3188',
    destinationLng: '103.8182',
  },
  {
    id: '8',
    title: 'COM3 Building',
    image: require('../../../assets/images/COM3-building.avif'),
  },
];
