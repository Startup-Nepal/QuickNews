export type Language = 'en' | 'ne' | 'roman_ne'

export interface Translations {
  latestStories: string
  curatedIntelligence: string
  categories: string
  allCategories: string
  sponsored: string
  premiumAds: string
  premiumAdsDesc: string
  searchNews: string
  home: string
  contact: string
  feedback: string
  login: string
  signUp: string
  myProfile: string
  saved: string
  following: string
  followers: string
  editProfile: string
  signOut: string
  signedInAs: string
  selectGenre: string
  exploreAll: string
  forYou: string
  loadMore: string
  errorLoading: string
  tryAgain: string
  noMatches: string
  brewingNews: string
}

export const languages = [
  { id: 'en', name: 'English' },
  { id: 'ne', name: 'नेपाली (Nepali)' },
  { id: 'roman_ne', name: 'Roman Nepali' },
] as const

export const translations: Record<Language, Translations> = {
  en: {
    latestStories: 'Latest Stories',
    curatedIntelligence: 'Curated intelligence for you',
    categories: 'Categories',
    allCategories: 'All Categories',
    sponsored: 'Sponsored',
    premiumAds: 'QuickNews Premium',
    premiumAdsDesc: 'Get ad-free experience and exclusive insights.',
    searchNews: 'Search news...',
    home: 'Home',
    contact: 'Contact',
    feedback: 'Feedback',
    login: 'Log In',
    signUp: 'Sign Up',
    myProfile: 'My Profile',
    saved: 'Saved',
    following: 'Following',
    followers: 'Followers',
    editProfile: 'Edit Profile',
    signOut: 'Sign Out',
    signedInAs: 'Signed in as',
    selectGenre: 'Select Genre',
    exploreAll: 'Explore All',
    forYou: 'For You',
    loadMore: 'Load More Stories',
    errorLoading: 'Error loading feed',
    tryAgain: 'Try Again',
    noMatches: 'No matches found',
    brewingNews: 'Brewing more news...',
  },
  ne: {
    latestStories: 'ताजा समाचार',
    curatedIntelligence: 'तपाईंको लागि छानिएका समाचार',
    categories: 'विधाहरू',
    allCategories: 'सबै विधाहरू',
    sponsored: 'प्रायोजित',
    premiumAds: 'क्विकन्युज प्रिमियम',
    premiumAdsDesc: 'विज्ञापन रहित अनुभव र विशेष जानकारी प्राप्त गर्नुहोस्।',
    searchNews: 'समाचार खोज्नुहोस्...',
    home: 'गृहपृष्ठ',
    contact: 'सम्पर्क',
    feedback: 'प्रतिक्रिया',
    login: 'लग-इन',
    signUp: 'दर्ता गर्नुहोस्',
    myProfile: 'मेरो प्रोफाइल',
    saved: 'सुरक्षित',
    following: 'पछ्याउँदै',
    followers: 'अनुयायीहरू',
    editProfile: 'प्रोफाइल सम्पादन',
    signOut: 'लग-आउट',
    signedInAs: 'यस रूपमा लग-इन',
    selectGenre: 'विधा छान्नुहोस्',
    exploreAll: 'सबै हेर्नुहोस्',
    forYou: 'तपाईंको लागि',
    loadMore: 'थप समाचारहरू',
    errorLoading: 'फिड लोड गर्दा त्रुटि भयो',
    tryAgain: 'फेरि प्रयास गर्नुहोस्',
    noMatches: 'केही भेटिएन',
    brewingNews: 'थप समाचार खोज्दै...',
  },
  roman_ne: {
    latestStories: 'Taja Samachar',
    curatedIntelligence: 'Tapai ko lagi xanieka news',
    categories: 'Vidha haru',
    allCategories: 'Sabai Vidha',
    sponsored: 'Sponsored',
    premiumAds: 'QuickNews Premium',
    premiumAdsDesc: 'Ad-free experience ra exclusive insights paunu hos.',
    searchNews: 'Samachar khojnu hos...',
    home: 'Home',
    contact: 'Contact',
    feedback: 'Feedback',
    login: 'Log In',
    signUp: 'Sign Up',
    myProfile: 'Mero Profile',
    saved: 'Saved',
    following: 'Following',
    followers: 'Followers',
    editProfile: 'Profile Milaune',
    signOut: 'Logout Garne',
    signedInAs: 'Signed in as',
    selectGenre: 'Genre Channuhos',
    exploreAll: 'Sabai Hernu hos',
    forYou: 'Tapai ko lagi',
    loadMore: 'Thap Samachar',
    errorLoading: 'Load garda error vayo',
    tryAgain: 'Pheri try garnu hos',
    noMatches: 'Kehi bhetiyena',
    brewingNews: 'Huna thau xa news...',
  },
}

export const useTranslation = (lang: Language = 'en') => {
  return translations[lang] || translations.en
}
