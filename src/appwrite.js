import { Client, Databases, ID, Query } from "appwrite";

const PROJECT_ID = import.meta.env.VITE_APPWRITE_PROJECT_ID;
const DATABASE_ID = import.meta.env.VITE_APPWRITE_DATABASE_ID;
const DATABASE_METRICS = import.meta.env.VITE_APPWRITE_TABLE_METRICS;

const client = new Client()
   .setEndpoint("https://sgp.cloud.appwrite.io/v1")
   .setProject(PROJECT_ID);

const database = new Databases(client);

export const updateSearchCount = async (searchTerm, movie) => {
   if (!searchTerm) return;
   try {
      const result = await database.listDocuments(
         DATABASE_ID,
         DATABASE_METRICS,
         [Query.equal("searchTerm", searchTerm)]
      );

      if (result.documents.length > 0) {
         const doc = result.documents[0];

         const updated = await database.updateDocument(
            DATABASE_ID,
            DATABASE_METRICS,
            doc.$id,
            { count: (doc.count ?? 0) + 1 }
         );
         return updated;
      } else {
         if (!movie) {
            console.warn("updateSearchCount: missing movie, skipping create");
            return;
         }
         const created = await database.createDocument(
            DATABASE_ID,
            DATABASE_METRICS,
            ID.unique(),
            {
               searchTerm,
               count: 1,
               movie_id: movie.id,
               poster_url: `https://image.tmdb.org/t/p/w500${movie.poster_path}`,
            }
         );
         console.log("Appwrite createDocument result:", created);
         return created;
      }
   } catch (error) {
      console.error("❌ Error updating search count in Appwrite:", error);
      throw error;
   }
};

export const getTrendingMovies = async () => {
   try {
      const result = await database.listDocuments(
         DATABASE_ID,
         DATABASE_METRICS,
         [Query.limit(5), Query.orderDesc("count")]
      );

      return result.documents;
   } catch (error) {
      console.log(error);
   }
};
