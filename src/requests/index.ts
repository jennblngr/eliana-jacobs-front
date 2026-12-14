import gql from "graphql-tag";

const COLLECTION_TYPE_NEWS_QUERY = gql`
	query News {
		news(pagination: { limit: 100 }) {
			documentId
			address {
				name
				street
				cp
				city
			}
			date {
				date
				start
				end
			}
			email
			image {
				src {
					url
					alternativeText
					mime
				}
				copyright
				link
			}
			publishedAt
			register {
				src
			}
			text
			title
			website
		}
	}
`;

const COLLECTION_TYPE_CATEGORIES_QUERY = gql`
	query Categories {
		categories {
			documentId
			index
			name
			placeholder {
				url
			}
			isLightTheme
			types {
				name
			}
			defaultLayout
		}
	}
`;

const COLLECTION_TYPE_FILTERS_QUERY = gql`
	query Types {
		types {
			documentId
			index
			name
			categories {
				documentId
				name
			}
			image {
				url
				alternativeText
			}
			layout
		}
	}
`;

const COLLECTION_TYPE_PROJECTS_QUERY = gql`
	query Projects {
		projects(pagination: { limit: 100 }) {
			documentId
			index
			categories {
				documentId
				name
			}
			date
			link {
				src
			}
			medias {
				copyright
				link
				src {
					alternativeText
					mime
					url
					formats
				}
				id
			}
			name
			text
			type {
				documentId
				name
			}
		}
	}
`;

const SINGLE_TYPE_ABOUT_QUERY = gql`
	query About {
		about {
			title
			socialNetworks {
				id
				link
			}
			cvLink
			practices {
				id
				title
				text
				image {
					id
					src {
						url
						alternativeText
						mime
					}
					copyright
					link
				}
			}
		}
	}
`;

export { COLLECTION_TYPE_NEWS_QUERY, COLLECTION_TYPE_CATEGORIES_QUERY, COLLECTION_TYPE_FILTERS_QUERY, COLLECTION_TYPE_PROJECTS_QUERY, SINGLE_TYPE_ABOUT_QUERY };
