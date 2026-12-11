import { ThemeName, Layout } from "./enums";

// #region Common
export interface State {
	app: {
		colorTheme: ThemeName;
		errorMessage: string;
		focusedImageIndex: number;
		isLoading: boolean;
		isMenuOpen: boolean;
	};
	selected: {
		article: string;
		category: string;
		filter: string;
		project: string;
	};
	collectionTypes: {
		news: Record<string, Article> | null;
		categories: Record<string, Category> | null;
		filters: Record<string, Filter> | null;
		projects: Record<string, Project> | null;
	};
	singleTypes: {
		about: About;
	};
}

export interface Formats {
	large: Format;
	medium: Format;
	small: Format;
	thumbnail: Format;
}

export interface Format {
	ext: string;
	hash: string;
	height: number;
	mime: string;
	name: string;
	path: string;
	provider_metadata: {
		public_id: string;
		resource_type: string;
	};
	size: number;
	url: string;
	width: number;
}

/**
 * Can be an image or a video.
 */
export interface Media {
	copyright: string | null;
	id: string;
	link: string | null;
	src: {
		alternativeText: string | null;
		mime: string;
		url: string;
		formats: Formats;
	};
}

export interface ObjectById<T> {
	[key: string]: T;
}
export interface Link {
	id: number;
	src: string;
	name: string;
}
// #endregion

// #region Single type "About"
export interface Practice {
	id: string;
	image: Media;
	text: string;
	title: string;
}

export interface About {
	cvLink: string;
	practices: Practice[];
	socialNetworks: { id: string; link: string }[];
	title: string;
}
// #endregion

// #region Collection type "News"
export interface Article {
	documentId: string;
	address: {
		name: string | null;
		street: string;
		cp: string;
		city: string;
	};
	date: {
		date: string;
		start: string;
		end: string;
	};
	email: string | null;
	title: string;
	publishedAt: string;
	image: Media;
	register: {
		email: string;
	} | null;
	text: string;
	website: string | null;
}
// #endregion

// #region Collection types "Category"
export interface Category {
	documentId: string;
	index: number;
	name: string;
	placeholder: {
		url: string;
	};
	types: { name: string }[];
	isLightTheme: boolean;
	defaultLayout: Layout;
}
// #endregion

// #region Collection types "Filter"
export interface Filter {
	documentId: string;
	categories: {
		documentId: string;
		name: string;
	}[];
	image: {
		url: string;
		alternativeText: string | null;
	} | null;
	name: string;
	layout: Layout;
	index: number;
}
// #endregion

// #region Collection types "Project"
export interface Project {
	documentId: string;
	categories: {
		documentId: string;
		name: string;
	}[];
	date: string;
	index: number;
	link: {
		src: string;
	};
	medias: Media[];
	name: string;
	text: string;
	type: {
		documentId: string;
		name: string;
	} | null;
}
// #endregion
