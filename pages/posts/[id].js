import Head from 'next/head';

// CONFIGURATION
// You can use process.env here if you configure .env.local
const API_BASE_URL = 'https://twli6kgj9k.execute-api.us-east-1.amazonaws.com/dev'; 
const CDN_BASE_URL = 'https://d34wmjl2ccaffd.cloudfront.net';

export default function PostPreview({ post, error }) {
  if (error) {
    return (
      <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
        <h1>Post not found</h1>
        <p>The post you are looking for does not exist or could not be loaded.</p>
        <a href="https://dev.campusmesh.com">Go to Home</a>
      </div>
    );
  }

  const title = post.postTitle || `Post by ${post.firstName} ${post.lastName}`;
  // Strip HTML tags
  let description = post.postContent ? post.postContent.replace(/<[^>]*>?/gm, '') : 'Check out this post on Uniconnect';
  description = description.substring(0, 200);
  
  let imageUrl = 'https://d34wmjl2ccaffd.cloudfront.net/default-share-image.png'; 
  if (post.media && post.media.length > 0) {
      imageUrl = `${CDN_BASE_URL}${post.media[0].mediaUrl}`;
  } else if (post.profilePicture) {
       imageUrl = `${CDN_BASE_URL}${post.profilePicture}`;
  }

  const pageUrl = `https://dev.campusmesh.com/posts/${post.postId}`; // Adjust domain as needed

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content={pageUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:image" content={imageUrl} />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content={pageUrl} />
        <meta property="twitter:title" content={title} />
        <meta property="twitter:description" content={description} />
        <meta property="twitter:image" content={imageUrl} />
      </Head>
      
      <div style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center', 
        justifyContent: 'center', 
        minHeight: '100vh',
        fontFamily: 'system-ui, -apple-system, sans-serif',
        padding: '20px',
        textAlign: 'center'
      }}>
        <h1>{title}</h1>
        <p style={{ maxWidth: '600px', lineHeight: '1.6' }}>{description}</p>
        <img 
          src={imageUrl} 
          alt="Post Preview" 
          style={{ maxWidth: '100%', maxHeight: '400px', borderRadius: '8px', marginTop: '20px' }} 
        />
        <div style={{ marginTop: '40px' }}>
            <a 
                href={`https://dev.campusmesh.com/post/${post.postId}`}
                style={{
                    padding: '12px 24px',
                    backgroundColor: '#0070f3',
                    color: 'white',
                    textDecoration: 'none',
                    borderRadius: '5px',
                    fontWeight: 'bold'
                }}
            >
                View Full Post in App
            </a>
        </div>
      </div>
    </>
  );
}

export async function getServerSideProps(context) {
  const { id } = context.params;
  const userAgent = context.req.headers['user-agent'] || '';
  
  // OPTIONAL: If you ONLY want to serve bots here and redirect humans immediately:
  // const isBot = /facebookexternalhit|twitterbot|whatsapp|linkedinbot/i.test(userAgent);
  // if (!isBot) {
  //   return {
  //     redirect: {
  //       destination: `https://dev.campusmesh.com/post/${id}`,
  //       permanent: false,
  //     },
  //   }
  // }

  try {
    const res = await fetch(`${API_BASE_URL}/post/listById-public/${id}`);
    const data = await res.json();

    if (!data || !data.data || !data.data.post) {
      return { props: { error: true } };
    }

    return {
      props: {
        post: data.data.post,
      },
    };
  } catch (error) {
    console.error('Error fetching post:', error);
    return { props: { error: true } };
  }
}
