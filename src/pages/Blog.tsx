import { PageLayout } from '@/components/layout/PageLayout';

const Blog = () => {
  const posts = [
    {
      id: 1,
      title: "Como escolher o vestido perfeito para sua ocasião especial",
      excerpt: "Dicas essenciais para encontrar o vestido ideal para casamentos, formaturas e eventos.",
      date: "2024-03-15",
      image: "/heather-ford-5gkYsrH_ebY-unsplash.jpg"
    },
    {
      id: 2,
      title: "Tendências da moda evangélica 2024",
      excerpt: "Descubra as principais tendências da moda cristã para este ano.",
      date: "2024-03-10",
      image: "/tu-tu-QZGQO3NvsLo-unsplash.jpg"
    },
    {
      id: 3,
      title: "Dicas de como combinar acessórios com seu look",
      excerpt: "Aprenda a valorizar ainda mais seus looks com os acessórios certos.",
      date: "2024-03-05",
      image: "/micheile-henderson-FpPcoOAk5PI-unsplash.jpg"
    }
  ];

  return (
    <PageLayout>
      <div className="space-y-8">
        <div className="text-center">
          <h1 className="text-4xl font-bold mb-4">Blog de Moda</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Dicas, tendências e inspirações para seu guarda-roupa
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
        {posts.map((post) => (
          <article key={post.id} className="bg-card rounded-lg overflow-hidden shadow-md">
            <img 
              src={post.image} 
              alt={post.title}
              className="w-full h-48 object-cover"
            />
            <div className="p-6">
              <time className="text-sm text-muted-foreground">{post.date}</time>
              <h2 className="text-xl font-bold mt-2 mb-3">{post.title}</h2>
              <p className="text-muted-foreground mb-4">{post.excerpt}</p>
              <button className="text-primary hover:underline">Ler mais</button>
            </div>
          </article>
        ))}
        </div>
      </div>
    </PageLayout>
  );
};

export default Blog;
