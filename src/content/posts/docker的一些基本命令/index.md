---
title: "docker的一些基本命令"
date: 2022-06-06
slug: "docker的一些基本命令"
description: "查询当前运行的docker进程 搜索镜像 拉取镜像 使用docker-compose安装 编辑好compose文件后，进入到目录里面，使用docker-compose命令安装 如果文件名不是默认的docker-compose，而是abc.yml，使用下面的指定命令安装 进入con"
categories: ["技术学习", "nas"]
tags: ["docker"]
---

### 查询当前运行的docker进程

```
# 查看运行中的容器
docker ps -a
# 利用grep 查看特定的容器
docker ps | grep qb
```

### 搜索镜像

```
# 搜索镜像
docker search mysql
```

![Untitled](https://s3-us-west-2.amazonaws.com/secure.notion-static.com/91818770-eed9-4c4a-bb8b-ddbaa096451a/Untitled.png)

### 拉取镜像

```
# 拉取镜像
docker pull <image>
```

### 使用docker-compose安装

编辑好compose文件后，进入到目录里面，使用docker-compose命令安装

```
# 执行启动命令
docker-compose up -d
```

如果文件名不是默认的docker-compose，而是abc.yml，使用下面的指定命令安装

```
docker-compose -f abc.yml up -d
```

### 进入container

进入docker 虚拟机 三条命令都可以

```
docker exec -i -t container_id /bin/bash
docker exec -i -t container_id sh
docker exec -i -t container_id bash
```

### 常用的几个命令

```
# 停止容器
docker stop <container>

# 重启容器
docker restart <container>

# 删除容器
docker rm <container>

# 启动容器
docker run <arg> ...<image>

# 删除不用的镜像
docker image prune
```

end
