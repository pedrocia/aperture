import { useEffect, useState, type FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../services/api';
import { usePosts } from '../context/PostContext';
import { Helpers } from '../utils/helpers';
import type {
  Comment,
  CreateCommentRequest,
  Post,
} from '../types';

export default function PostDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getPostById, toggleLike } = usePosts();

  const [post, setPost] = useState<Post | null>(null);
  const [comments, setComments] = useState<Comment[]>([]);

  const [newComment, setNewComment] = useState('');

  const [loadingPost, setLoadingPost] = useState(true);
  const [loadingComments, setLoadingComments] = useState(true);
  const [likeInProgress, setLikeInProgress] = useState(false);
  const [sendingComment, setSendingComment] = useState(false);

  const [error, setError] = useState('');
  const [commentError, setCommentError] = useState('');

  useEffect(() => {
    if (!id) {
      setError('Publicação inválida.');
      setLoadingPost(false);
      setLoadingComments(false);
      return;
    }

    const loadPost = async () => {
      setLoadingPost(true);
      setError('');

      try {
        const loadedPost = await getPostById(id);
        setPost(loadedPost);
      } catch {
        setError('Não foi possível carregar a publicação.');
      } finally {
        setLoadingPost(false);
      }
    };

    const loadComments = async () => {
      setLoadingComments(true);
      setCommentError('');

      try {
        const loadedComments = await api.get<Comment[]>(
          `/posts/${id}/comments`,
        );

        setComments(loadedComments);
      } catch {
        setCommentError('Não foi possível carregar os comentários.');
      } finally {
        setLoadingComments(false);
      }
    };

    void loadPost();
    void loadComments();
  }, [id, getPostById]);

  const handleLike = async () => {
    if (!post || likeInProgress) {
      return;
    }

    const previousPost = post;

    const optimisticPost: Post = {
      ...post,
      likedByMe: !post.likedByMe,
      likesCount: Math.max(
        0,
        post.likesCount + (post.likedByMe ? -1 : 1),
      ),
    };

    setError('');
    setLikeInProgress(true);
    setPost(optimisticPost);

    try {
      const updatedPost = await toggleLike(post.id);
      setPost(updatedPost);
    } catch {
      setPost(previousPost);
      setError('Não foi possível atualizar a curtida. Tente novamente.');
    } finally {
      setLikeInProgress(false);
    }
  };

  const handleCommentSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();

    if (!post || sendingComment) {
      return;
    }

    const content = newComment.trim();

    if (!content) {
      setCommentError('Digite um comentário antes de enviar.');
      return;
    }

    if (content.length > 1000) {
      setCommentError(
        'O comentário deve possuir no máximo 1000 caracteres.',
      );
      return;
    }

    const request: CreateCommentRequest = {
      content,
    };

    setSendingComment(true);
    setCommentError('');

    try {
      const createdComment = await api.post<Comment>(
        `/posts/${post.id}/comments`,
        request,
      );

      setComments((currentComments) => [
        ...currentComments,
        createdComment,
      ]);

      setPost((currentPost) => {
        if (!currentPost) {
          return currentPost;
        }

        return {
          ...currentPost,
          commentsCount: currentPost.commentsCount + 1,
        };
      });

      setNewComment('');
    } catch {
      setCommentError(
        'Não foi possível enviar o comentário. Tente novamente.',
      );
    } finally {
      setSendingComment(false);
    }
  };

  if (loadingPost) {
    return <p>Carregando publicação...</p>;
  }

  if (!post) {
    return <p role="alert">{error || 'Publicação não encontrada.'}</p>;
  }

  return (
    <div
      style={{
        maxWidth: 800,
        margin: '0 auto',
        paddingBottom: 40,
      }}
    >
      <button
        type="button"
        onClick={() => navigate('/feed')}
        style={{
          marginBottom: 15,
          padding: '8px 14px',
          borderRadius: 8,
          border: '1px solid #444',
          background: '#242424',
          color: '#fff',
          cursor: 'pointer',
        }}
      >
        ← Voltar
      </button>

      <article
        style={{
          background: '#1a1a1a',
          borderRadius: 14,
          overflow: 'hidden',
        }}
      >
        <img
          src={post.imageUrl}
          alt={post.caption}
          style={{
            width: '100%',
            maxHeight: 700,
            objectFit: 'contain',
            background: '#111',
            display: 'block',
          }}
        />

        <div style={{ padding: 20 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              marginBottom: 16,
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
              width={46}
              height={46}
              style={{
                borderRadius: '50%',
                objectFit: 'cover',
              }}
            />

            <div>
              <strong>{post.author.name}</strong>

              <div style={{ color: '#999' }}>
                @{post.author.username}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleLike()}
            disabled={likeInProgress}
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
              cursor: likeInProgress ? 'wait' : 'pointer',
              opacity: likeInProgress ? 0.6 : 1,
            }}
          >
            {post.likedByMe ? '❤️' : '🤍'}
          </button>

          <p>
            <strong>
              {post.likesCount}{' '}
              {post.likesCount === 1 ? 'curtida' : 'curtidas'}
            </strong>

            {' · '}

            💬 {post.commentsCount}{' '}
            {post.commentsCount === 1
              ? 'comentário'
              : 'comentários'}
          </p>

          {error && (
            <p
              role="alert"
              style={{
                padding: 10,
                borderRadius: 8,
                background: '#3a1717',
              }}
            >
              {error}
            </p>
          )}

          <p style={{ fontSize: 17 }}>{post.caption}</p>

          <p style={{ color: '#999' }}>
            {Helpers.formatDate(post.createdAt)}
          </p>

          {post.categories.length > 0 && (
            <div style={{ marginBottom: 18 }}>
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
          )}

          {post.exifData && (
            <div
              className="exif-card"
              style={{
                padding: 12,
                borderRadius: 10,
                background: '#242424',
                marginBottom: 24,
              }}
            >
              <span>
                📷 {post.exifData.make} {post.exifData.model}
              </span>{' '}

              <span>🔍 {post.exifData.lensModel}</span>{' '}

              <span>
                📏 {post.exifData.focalLength}mm
              </span>{' '}

              <span>⚡ ISO {post.exifData.iso}</span>
            </div>
          )}

          <section
            style={{
              borderTop: '1px solid #333',
              paddingTop: 20,
            }}
          >
            <h2
              style={{
                marginTop: 0,
                fontSize: 21,
              }}
            >
              Comentários
            </h2>

            <form
              onSubmit={handleCommentSubmit}
              style={{
                display: 'flex',
                gap: 10,
                marginBottom: 22,
              }}
            >
              <textarea
                value={newComment}
                onChange={(event) =>
                  setNewComment(event.target.value)
                }
                placeholder="Escreva um comentário..."
                maxLength={1000}
                rows={2}
                disabled={sendingComment}
                style={{
                  flex: 1,
                  resize: 'vertical',
                  minHeight: 46,
                  padding: 12,
                  borderRadius: 10,
                  border: '1px solid #444',
                  background: '#242424',
                  color: '#fff',
                  font: 'inherit',
                }}
              />

              <button
                type="submit"
                disabled={
                  sendingComment || !newComment.trim()
                }
                style={{
                  alignSelf: 'stretch',
                  padding: '0 18px',
                  border: 'none',
                  borderRadius: 10,
                  background: '#646cff',
                  color: '#fff',
                  cursor:
                    sendingComment || !newComment.trim()
                      ? 'not-allowed'
                      : 'pointer',
                  opacity:
                    sendingComment || !newComment.trim()
                      ? 0.6
                      : 1,
                }}
              >
                {sendingComment ? 'Enviando...' : 'Comentar'}
              </button>
            </form>

            <div
              style={{
                marginTop: -12,
                marginBottom: 18,
                color:
                  newComment.length >= 950
                    ? '#ffb86c'
                    : '#888',
                fontSize: 13,
              }}
            >
              {newComment.length}/1000
            </div>

            {commentError && (
              <p
                role="alert"
                style={{
                  padding: 10,
                  borderRadius: 8,
                  background: '#3a1717',
                }}
              >
                {commentError}
              </p>
            )}

            {loadingComments ? (
              <p>Carregando comentários...</p>
            ) : comments.length === 0 ? (
              <p style={{ color: '#999' }}>
                Esta publicação ainda não possui comentários.
              </p>
            ) : (
              <div
                style={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 16,
                }}
              >
                {comments.map((comment) => (
                  <article
                    key={comment.id}
                    style={{
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: 12,
                      paddingBottom: 16,
                      borderBottom: '1px solid #2f2f2f',
                    }}
                  >
                    <img
                      src={
                        comment.authorAvatarUrl ??
                        `https://ui-avatars.com/api/?name=${encodeURIComponent(
                          comment.authorName,
                        )}`
                      }
                      alt={`Avatar de ${comment.authorName}`}
                      width={40}
                      height={40}
                      style={{
                        borderRadius: '50%',
                        objectFit: 'cover',
                        flexShrink: 0,
                      }}
                    />

                    <div style={{ flex: 1 }}>
                      <div>
                        <strong>{comment.authorName}</strong>{' '}

                        <span style={{ color: '#888' }}>
                          @{comment.authorUsername}
                        </span>
                      </div>

                      <p
                        style={{
                          marginTop: 6,
                          marginBottom: 6,
                          whiteSpace: 'pre-wrap',
                          overflowWrap: 'anywhere',
                        }}
                      >
                        {comment.content}
                      </p>

                      <small style={{ color: '#777' }}>
                        {Helpers.formatDate(comment.createdAt)}
                      </small>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        </div>
      </article>
    </div>
  );
}