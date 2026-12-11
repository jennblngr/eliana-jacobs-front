import { defineStore } from "pinia";
import { computed, reactive, toRefs } from "vue";

import type { DocumentNode } from "graphql";

import graphqlClient from "@/utils/graphql";
import { flattenStrapi4 } from "@/utils/flattenStrapi4";
import { slugifyString } from "@/utils/slugify";

import { COLLECTION_TYPE_CATEGORIES_QUERY, COLLECTION_TYPE_NEWS_QUERY, COLLECTION_TYPE_FILTERS_QUERY, SINGLE_TYPE_ABOUT_QUERY, COLLECTION_TYPE_PROJECTS_QUERY } from "@/requests";
import * as STRAPI_4_QUERIES from "@/requests/strapi-4";
import { ThemeName } from "@/common/enums";
import type { State, About, Article, Category, Filter, Project } from "@/common/types";

// #region Helpers
function getSocialNetworkNameFromLink(link: string): string {
	const hostnameParts = new URL(link).hostname.split(".");

	return hostnameParts.length >= 2 ? hostnameParts[hostnameParts.length - 2] : hostnameParts[0];
}

function indexByName<T>(entries: T[], getName: (entry: T) => string): Record<string, T> {
	return entries.reduce((acc: Record<string, T>, entry: T) => {
		acc[slugifyString(getName(entry))] = entry;

		return acc;
	}, {});
}

// The API moves from Strapi 4 to Strapi 5, which answers in another format.
// Until the upgrade is deployed, a failed Strapi 5 query falls back to the
// Strapi 4 one, whose answer is flattened to the Strapi 5 format. To delete
// after the upgrade, with src/requests/strapi-4.ts and flattenStrapi4.
let apiIsStrapi4: boolean | null = null;

async function queryContent<T>(field: string, query: DocumentNode, strapi4Query: DocumentNode): Promise<T> {
	if (apiIsStrapi4 !== true) {
		try {
			const response = await graphqlClient.query({ query });
			apiIsStrapi4 = false;

			return response.data[field];
		} catch (error) {
			if (apiIsStrapi4 === false) {
				throw error;
			}

			console.debug("[app] the API does not answer in the Strapi 5 format, trying Strapi 4:", error);
		}
	}

	const response = await graphqlClient.query({ query: strapi4Query });
	apiIsStrapi4 = true;

	return flattenStrapi4(response.data[field]) as T;
}
// #endregion

export const useMainStore = defineStore("main", () => {
	const state = reactive<State>({
		app: {
			colorTheme: ThemeName.DARK,
			errorMessage: "",
			focusedImageIndex: 0,
			isLoading: true,
			isMenuOpen: false,
		},
		selected: {
			article: "",
			category: "",
			filter: "",
			project: "",
		},
		collectionTypes: {
			news: null,
			categories: null,
			projects: null,
			filters: null,
		},
		singleTypes: {
			about: {
				title: "",
				socialNetworks: [],
				cvLink: "",
				practices: [],
			},
		},
	});

	// #region Basic getters
	const filters = computed<Filter[]>(() => {
		return Object.values(state.collectionTypes.filters ?? {});
	});

	const projects = computed<Project[]>(() => {
		return Object.values(state.collectionTypes.projects ?? {});
	});

	const categories = computed<Category[]>(() => {
		return Object.values(state.collectionTypes.categories ?? {});
	});
	// #endregion

	// #region Other getters
	const sortedCategories = computed<Category[]>(() => {
		return categories.value.sort((category1, category2) => {
			if (category1.index < category2.index) {
				return -1;
			} else {
				return 1;
			}
		});
	});

	const sortedProjects = computed<Project[]>(() => {
		return projects.value
			.filter((project) => {
				return project.categories.some((category) => slugifyString(category.name) === state.selected.category);
			})
			.filter((project) => {
				if (state.selected.filter === "all") {
					return true;
				}

				if (!project.type) {
					return false;
				}

				return slugifyString(project.type.name) === state.selected.filter;
			})
			.sort((projectA, projectB) => {
				if (projectA.index < projectB.index) {
					return -1;
				}

				if (projectA.index > projectB.index) {
					return 1;
				}

				return 0;
			});
	});

	const filtersBySelectedCategory = computed<Filter[]>(() => {
		if (!state.selected.category) {
			return [];
		}

		return filters.value.filter((filter) => filter.categories.some((category) => slugifyString(category.name) === state.selected.category));
	});

	const socialNetworkIcons = computed<Record<string, string>>(() => {
		return state.singleTypes.about.socialNetworks.reduce((acc: Record<string, string>, socialNetwork: { id: string; link: string }) => {
			acc[socialNetwork.id] = getSocialNetworkNameFromLink(socialNetwork.link);

			return acc;
		}, {});
	});
	// #endregion

	const lightTheme = computed<boolean>(() => {
		return Boolean(state.collectionTypes.categories?.[state.selected.category]?.isLightTheme);
	});

	const themeMustBeLight = computed<boolean>(() => {
		// Theme must be light when we visit some categories, if the navbar menu is not open.
		if (state.app.isMenuOpen) {
			return false;
		} else {
			return lightTheme.value;
		}
	});
	// #endregion

	// #region Getters
	async function getData(): Promise<void> {
		console.debug("[app] data initialization...");

		state.singleTypes.about = await queryContent<About>("about", SINGLE_TYPE_ABOUT_QUERY, STRAPI_4_QUERIES.SINGLE_TYPE_ABOUT_QUERY);
		console.debug("[app] single type - about:", state.singleTypes.about);

		const news = await queryContent<Article[]>("news", COLLECTION_TYPE_NEWS_QUERY, STRAPI_4_QUERIES.COLLECTION_TYPE_NEWS_QUERY);
		state.collectionTypes.news = indexByName(news, (article) => article.title);

		const categories = await queryContent<Category[]>("categories", COLLECTION_TYPE_CATEGORIES_QUERY, STRAPI_4_QUERIES.COLLECTION_TYPE_CATEGORIES_QUERY);
		state.collectionTypes.categories = indexByName(categories, (category) => category.name);

		const filters = await queryContent<Filter[]>("types", COLLECTION_TYPE_FILTERS_QUERY, STRAPI_4_QUERIES.COLLECTION_TYPE_FILTERS_QUERY);
		state.collectionTypes.filters = indexByName(filters, (filter) => filter.name);

		const projects = await queryContent<Project[]>("projects", COLLECTION_TYPE_PROJECTS_QUERY, STRAPI_4_QUERIES.COLLECTION_TYPE_PROJECTS_QUERY);
		state.collectionTypes.projects = indexByName(projects, (project) => project.name);

		console.debug("[app] collection type - news:", news);
		console.debug("[app] collection type - categories:", categories);
		console.debug("[app] collection type - filters:", filters);
		console.debug("[app] collection type - projects:", projects);
	}
	// #endregion

	// #region Basic setters
	function setCategory(category: string | undefined): void {
		if (!category) {
			return;
		}

		const slugifiedCategory = slugifyString(category);

		window.localStorage.setItem("category", slugifiedCategory);
		state.selected.category = slugifiedCategory;

		const filterName = window.localStorage.getItem("filter");

		// If there's a filter stored, use it only if it belongs to the newly selected category.
		const isFilterValidForCategory = filtersBySelectedCategory.value.some((filter) => slugifyString(filter.name) === filterName);

		if (filterName && isFilterValidForCategory) {
			setFilter(filterName);

			return;
		}

		if (filtersBySelectedCategory.value.length) {
			const hasAllFilter = filtersBySelectedCategory.value.find((filter) => filter.name === "All");

			if (hasAllFilter) {
				setFilter(slugifyString(hasAllFilter.name));
			} else {
				setFilter(slugifyString(filtersBySelectedCategory.value[0].name));
			}
		} else {
			setFilter("all");
		}
	}

	function resetCategory(): void {
		window.localStorage.removeItem("category");
		state.selected.category = "";
	}

	function setFilter(filter: string | undefined): void {
		if (!filter) {
			return;
		}

		const slugifiedName = slugifyString(filter);

		window.localStorage.setItem("filter", slugifiedName);

		state.selected.filter = slugifiedName;
	}

	function setProject(name: string | undefined): void {
		if (!name) {
			return;
		}

		const slugifiedName = slugifyString(name);

		window.localStorage.setItem("project", slugifiedName);

		state.selected.project = slugifiedName;
	}

	function setArticle(title: string | undefined): void {
		if (!title) {
			return;
		}

		const slugifiedTitle = slugifyString(title);

		window.localStorage.setItem("article", slugifiedTitle);

		state.selected.article = slugifiedTitle;
	}
	// #endregion

	// #region Other setters
	function setIsLoading(isLoading: boolean): void {
		state.app.isLoading = isLoading;
	}

	function setIsMenuOpen(isMenuOpen: boolean): void {
		state.app.isMenuOpen = isMenuOpen;
	}

	function setErrorMessage(errorMessage: string): void {
		state.app.errorMessage = errorMessage;
	}

	function setColorTheme(colorTheme: ThemeName): void {
		state.app.colorTheme = colorTheme;
	}

	function setFocusedImageIndex(imageIndex: number): void {
		state.app.focusedImageIndex = imageIndex;
	}
	// #endregion

	return {
		// State
		...toRefs(state),

		// Basic getters
		filters,
		projects,
		categories,

		// Getters
		sortedCategories,
		sortedProjects,
		filtersBySelectedCategory,
		socialNetworkIcons,

		lightTheme,
		themeMustBeLight,

		// Getters
		getData,

		// Basic setters
		setCategory,
		resetCategory,
		setFilter,
		setProject,
		setArticle,

		// Other setters
		setIsLoading,
		setIsMenuOpen,
		setErrorMessage,
		setColorTheme,
		setFocusedImageIndex,
	};
});
