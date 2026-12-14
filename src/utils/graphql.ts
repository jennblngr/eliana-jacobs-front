import { ApolloClient, HttpLink, InMemoryCache } from "@apollo/client";

const API_URL = import.meta.env.VITE_API_URL;

export default new ApolloClient({
	link: new HttpLink({ uri: API_URL + "/graphql" }),
	cache: new InMemoryCache(),
});
