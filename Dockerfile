########################
# Build stage
########################
FROM node:20-alpine AS builder

WORKDIR /app

# 패키지 파일 먼저 복사 (캐시 최적화)
COPY package.json yarn.lock ./

# 의존성 설치
RUN yarn install --frozen-lockfile

# 소스 코드 복사
COPY . .

# 빌드
RUN yarn build


########################
# Runner stage
########################
FROM node:20-alpine AS runner

WORKDIR /app

# ===== 핵심 =====
# Node.js + OS 타임존 설정
ENV NODE_ENV=production
ENV TZ=Asia/Seoul

# tzdata 설치 후 타임존 설정
RUN apk add --no-cache tzdata curl \
  && ln -snf /usr/share/zoneinfo/Asia/Seoul /etc/localtime \
  && echo "Asia/Seoul" > /etc/timezone \
  && apk del tzdata

# 빌드 결과물 복사
COPY --from=builder /app/dist ./dist
COPY --from=builder /app/node_modules ./node_modules
COPY --from=builder /app/package.json ./package.json
COPY --from=builder /app/yarn.lock ./yarn.lock

# env 파일 (선택)
COPY --from=builder /app/.env* ./

# 템플릿/에셋 (handlebars 등)
COPY --from=builder /app/src ./src

# 포트
EXPOSE 80
ENV PORT=80

# 실행
CMD ["node", "dist/main.js"]
