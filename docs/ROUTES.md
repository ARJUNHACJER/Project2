# CampusConnect route map

| Route | Screen | Access |
|---|---|---|
| `/` | Landing | Public |
| `/login` | Login | Public |
| `/signup` | Sign up | Public |
| `/opportunities` | Opportunities | Public |
| `/career` | Career paths | Public |
| `/career/:slug` | Career details | Public |
| `/projects` | Projects | Public |
| `/projects/:id` | Project details | Public |
| `/benefits` | Benefits | Public |
| `/resources` | Resources | Public |
| `/toolkit` | Toolkit | Public/auth-aware |
| `/campus` | Redirects to opportunities | Public |
| `/events` | Redirects through campus | Public |
| `/explore` | Redirects to career | Public |
| `/onboarding` | Profile onboarding | Authenticated |
| `/dashboard` | Dashboard | Authenticated + profile complete |
| `/saved` | Saved items | Authenticated + profile complete |
| `/profile` | Profile | Authenticated + profile complete |
| `/search` | Search | Authenticated + profile complete |
| `/admin` | Admin dashboard | Authenticated + profile complete + admin |
| `/admin/:entityKey` | Admin content manager | Authenticated + profile complete + admin |
