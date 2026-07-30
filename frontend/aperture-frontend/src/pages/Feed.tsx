import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { usePosts } from '../context/PostContext';
import { api } from '../services/api';
import { Helpers } from '../utils/helpers';

interface CategoryOption {
  slug: string;
  label: string;
}

const AVAILABLE_CATEGORIES: CategoryOption[] = [
  { slug: 'natureza', label: 'Natureza' },
  { slug: 'automotivo', label: 'Automotivo' },
  { slug: 'retratos', label: 'Retratos' },
  { slug: 'rua', label: 'Fotografia de rua' },
  { slug: 'arquitetura', label: 'Arquitetura' },
  { slug: 'animais', label: 'Animais' },
  { slug: 'noturna', label: 'Noturna' },
  { slug: 'esportes', label: 'Esportes' },
  { slug: 'viagem', label: 'Viagem' },
  { slug: 'macro', label: 'Macro' },
];

export default function Feed() {
  const {
    posts,
    loading,
    loadFeed,
    toggleLike,
  } = usePosts();

  const [preferences, setPreferences] = useState<string[]>(
  AVAILABLE_CATEGORIES.map((category) => category.slug),
);
  const [preferencesLoading, setPreferencesLoading] = useState(true);
  const [preferencesSaving, setPreferencesSaving] = useState(false);
  const [likeInProgress, setLikeInProgress] =
    useState<Set<string>>(new Set());
  const [error, setError] = useState('');

  useEffect(() => {
    const loadInitialData = async () => {
      setError('');
      setPreferencesLoading(true);

      try {
        const savedPreferences =
  await api.get<string[]>('/me/preferences');

if (savedPreferences.length === 0) {
  const allCategories = AVAILABLE_CATEGORIES.map(
    (category) => category.slug,
  );

  const initialPreferences = await api.put<string[]>(
    '/me/preferences',
    {
      categories: allCategories,
    },
  );

  setPreferences(initialPreferences);
} else {
  setPreferences(savedPreferences);
}

await loadFeed();
      } catch {
        setError(
          'Não foi possível carregar o feed ou suas preferências.',
        );
      } finally {
        setPreferencesLoading(false);
      }
    };

    void loadInitialData();
  }, []);

  const handlePreferenceChange = async (slug: string) => {
    if (preferencesSaving) {
      return;
    }

    const previousPreferences = preferences;

    const nextPreferences = preferences.includes(slug)
      ? preferences.filter((item) => item !== slug)
      : [...preferences, slug];

    setPreferences(nextPreferences);
    setPreferencesSaving(true);
    setError('');

    try {
      const savedPreferences = await api.put<string[]>(
        '/me/preferences',
        {
          categories: nextPreferences,
        },
      );

      setPreferences(savedPreferences);

      await loadFeed();
    } catch {
      setPreferences(previousPreferences);

      setError(
        'Não foi possível salvar suas preferências.',
      );
    } finally {
      setPreferencesSaving(false);
    }
  };

  const handleLike = async (postId: string) => {
    if (likeInProgress.has(postId)) {
      return;
    }

    setError('');

    setLikeInProgress(
      (current) => new Set(current).add(postId),
    );

    try {
      await toggleLike(postId);
    } catch {
      setError(
        'Não foi possível atualizar a curtida. Tente novamente.',
      );
    } finally {
      setLikeInProgress((current) => {
        const next = new Set(current);
        next.delete(postId);
        return next;
      });
    }
  };

  return (
    <div style={{ maxWidth: 760, margin: '0 auto' }}>
      <h1>📸 Feed</h1>

      <section
        style={{
          background: '#1a1a1a',
          borderRadius: 14,
          padding: 18,
          marginBottom: 24,
        }}
      >
        <h2
          style={{
            marginTop: 0,
            marginBottom: 8,
            fontSize: 20,
          }}
        >
          Seus interesses
        </h2>

        <p
          style={{
            marginTop: 0,
            marginBottom: 16,
            color: '#aaa',
          }}
        >
          Escolha os tipos de fotografia que você deseja ver
          primeiro no feed.
        </p>

        {preferencesLoading ? (
          <p>Carregando preferências...</p>
        ) : (
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: 10,
            }}
          >
            {AVAILABLE_CATEGORIES.map((category) => {
              const selected =
                preferences.includes(category.slug);

              return (
                <button
                  key={category.slug}
                  type="button"
                  disabled={preferencesSaving}
                  onClick={() =>
                    void handlePreferenceChange(category.slug)
                  }
                  aria-pressed={selected}
                  style={{
                    border: selected
                      ? '1px solid #61dafb'
                      : '1px solid #555',
                    borderRadius: 999,
                    padding: '8px 14px',
                    background: selected
                      ? '#173440'
                      : '#242424',
                    color: selected
                      ? '#61dafb'
                      : '#ddd',
                    cursor: preferencesSaving
                      ? 'wait'
                      : 'pointer',
                    opacity: preferencesSaving ? 0.7 : 1,
                  }}
                >
                  {selected ? '✓ ' : ''}
                  {category.label}
                </button>
              );
            })}
          </div>
        )}

        {preferencesSaving && (
          <p
            style={{
              marginBottom: 0,
              color: '#aaa',
              fontSize: 14,
            }}
          >
            Salvando preferências...
          </p>
        )}
      </section>

      {error && (
        <p
          role="alert"
          style={{
            padding: 12,
            borderRadius: 8,
            background: '#3a1717',
          }}
        >
          {error}
        </p>
      )}

      {loading ? (
        <p>Carregando feed...</p>
      ) : (
        posts.map((post) => {
          const disabled = likeInProgress.has(post.id);

          return (
            <article
              key={post.id}
              style={{
                background: '#1a1a1a',
                borderRadius: 14,
                overflow: 'hidden',
                marginBottom: 24,
              }}
            >
              <div
                style={{
                  padding: 14,
                  display: 'flex',
                  gap: 10,
                  alignItems: 'center',
                }}
              >
                <img
                  src={
                    post.author.avatarUrl ??
                    `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      post.author.name,
                    )}`
                  }
                  alt={`Avatar de ${post.author.name}`}
                  width={40}
                  height={40}
                  style={{ borderRadius: '50%' }}
                />

                <div>
                  <strong>{post.author.name}</strong>

                  <div style={{ color: '#888' }}>
                    @{post.author.username}
                    {' · '}
                    {Helpers.formatDate(post.createdAt)}
                  </div>
                </div>
              </div>

              <Link to={`/post/${post.id}`}>
                <img
                  src={post.imageUrl}
                  alt={post.caption}
                  style={{
                    width: '100%',
                    maxHeight: 620,
                    objectFit: 'cover',
                  }}
                />
              </Link>

              <div style={{ padding: 14 }}>
                <button
                  type="button"
                  onClick={() =>
                    void handleLike(post.id)
                  }
                  disabled={disabled}
                  aria-label={
                    post.likedByMe
                      ? 'Remover curtida'
                      : 'Curtir publicação'
                  }
                  aria-pressed={post.likedByMe}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    padding: '4px 0',
                    fontSize: 28,
                    cursor: disabled
                      ? 'wait'
                      : 'pointer',
                    opacity: disabled ? 0.6 : 1,
                  }}
                >
                  {post.likedByMe ? '❤️' : '🤍'}
                </button>

                <p style={{ marginTop: 4 }}>
                  <strong>
                    {post.likesCount}{' '}
                    {post.likesCount === 1
                      ? 'curtida'
                      : 'curtidas'}
                  </strong>

                  {' · '}

                  💬 {post.commentsCount}{' '}
                  {post.commentsCount === 1
                    ? 'comentário'
                    : 'comentários'}
                </p>

                <p>{post.caption}</p>

                <div>
                  {post.categories.map((category) => (
                    <span
                      key={category}
                      style={{
                        marginRight: 8,
                        color: '#61dafb',
                      }}
                    >
                      #{category}
                    </span>
                  ))}
                </div>
              </div>
            </article>
          );
        })
      )}
    </div>
  );
}