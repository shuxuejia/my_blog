---
title: "docker安装adguard-home"
date: 2022-12-04
slug: "docker安装adguard-home"
description: "关于adguard-home是什么不做说明，只记录一些核心设置。很多设置是学习其他的一些人的，不一定是最优化的，请自己辨别。 docker-compose 设置文件 adguard大部分的设置使用默认即可，下面几个简单设置一下。 DNS设置 上游服务器 尽量使用加密的服务器，并行"
hero: "/wp-content/uploads/2022/12/Pasted-image-20221204225425.webp"
categories: ["nas"]
tags: ["docker", "nas"]
---

关于adguard-home是什么不做说明，只记录一些核心设置。很多设置是学习其他的一些人的，不一定是最优化的，请自己辨别。

docker-compose 设置文件

```
version: "2.1"

services:
   adguardhome:
     image: adguard/adguardhome
     container_name: adguardhome
     ports:
       - 53:53/tcp
       - 53:53/udp
       - 784:784/udp
       - 853:853/tcp
       - 3001:3000/tcp
       - 3002:80/tcp
     volumes:
       - /volume1/docker/adguardhome/work:/opt/adguardhome/work
       - /volume1/docker/adguardhome/conf:/opt/adguardhome/conf
```

adguard大部分的设置使用默认即可，下面几个简单设置一下。

### DNS设置

#### 上游服务器

尽量使用加密的服务器，并行请求或者负载均衡

```
tls://dns.pub
https://dns.pub/dns-query
tls://dns.alidns.com
https://dns.alidns.com/dns-query
tls://1.1.1.1/dns-query
tls://dns.google
https://dns.google/dns-query
```

#### Bootstrap DNS 服务器

尽量使用服务商提供的服务器或者大型公开的服务器

```
119.28.28.28
223.5.5.5
202.106.195.68
```

#### DNS缓存配置

缓存大小 8888888，最下ttl 2，最大ttl86400

dns的其他配置使用默认即可

### DNS 拦截列表

使用常用的几个集合即可，多了并不一定效果好

```
# halflife
https://raw.githubusercontent.com/sbwml/halflife-list/master/ad-pc.txt

# adgk手机去广告规则
https://raw.githubusercontent.com/banbendalao/ADgk/master/ADgk.txt

# oisd full
https://abp.oisd.nl
```

### 自定义过滤列表

我的HOSTS文件加了以下项目

```
# adobe
127.0.0.1 geo2.adobe.com
127.0.0.1 flash.2144.com
127.0.0.1 www.2144.cn
127.0.0.1 www.flash.cn
127.0.0.1 www.2345.com
127.0.0.1 hao.360.com
127.0.0.1 www.hao123.com
127.0.0.1 mini.eastday.com
127.0.0.1 www.miercn.com
127.0.0.1 toutiao.china.com
127.0.0.1 www.toutiao.com
127.0.0.1 www.xinwentoutiao.net
127.0.0.1 tuijian.hao123.com
127.0.0.1 www.tiatiatoutiao.com
127.0.0.1 kan.china.com
127.0.0.1 junshi.china.com
127.0.0.1 taihainet.com
127.0.0.1 cpro.baidu.com
127.0.0.1 p.yiqifa.org
127.0.0.1 p.eqifa.com
127.0.0.1 ntp.msn.cn
127.0.0.1 p.gouwubang.com
127.0.0.1 acroipm.adobe.com 
127.0.0.1 oobe.adobe.com
# 小米去广告
127.0.0.1 ad.mi.com
127.0.0.1 ad.xiaomi.com
127.0.0.1 ad1.xiaomi.com
127.0.0.1 tat.pandora.xiaomi.com
127.0.0.1 api.ad.xiaomi.com
127.0.0.1 t7z.cupid.ptqy.gitv.tv
127.0.0.1 ad.xiaomi.com
127.0.0.1 api.ad.xiaomi.com
127.0.0.1 sdkconfig.ad.xiaomi.com
127.0.0.1 stat.pandora.xiaomi.com
127.0.0.1 upgrade.mishop.pandora.xiaomi.com
127.0.0.1 logonext.tv.kuyun.com
127.0.0.1 config.kuyun.com
127.0.0.1 mishop.pandora.xiaomi.com
127.0.0.1 dvb.pandora.xiaomi.com
127.0.0.1 api.ad.xiaomi.com
127.0.0.1 de.pandora.xiaomi.com
127.0.0.1 data.mistat.xiaomi.com
127.0.0.1 jellyfish.pandora.xiaomi.com
127.0.0.1 gallery.pandora.xiaomi.com
127.0.0.1 bss.pandora.xiaomi.com
127.0.0.1 gvod.aiseejapp.atianqi.com
127.0.0.1 sdkauth.hpplay.cn
127.0.0.1 adeng.hpplay.cn
127.0.0.1 ad.hpplay.cn
127.0.0.1 conf.hpplay.cn
127.0.0.1 fix.hpplay.cn
127.0.0.1 adcdn.hpplay.cn
127.0.0.1 sl.hpplay.cn
127.0.0.1 rp.hpplay.cn
127.0.0.1 h5.hpplay.com.cn
127.0.0.1 hpplay.cdn.cibn.cc
127.0.0.1 sdkauth.hpplay.cn
127.0.0.1 imdns.hpplay.cn
127.0.0.1 vipauth.hpplay.cn
127.0.0.1 rp.hpplay.cn
127.0.0.1 sl.hpplay.cn
127.0.0.1 519332DA.rtc.youme.im
127.0.0.1 hotupgrade.hpplay.
127.0.0.1 pin.hpplay.cn
127.0.0.1 tvapp.hpplay.cn
127.0.0.1 hpplay.cdn.cibn.cc
127.0.0.1 image.hpplay.cn
127.0.0.1 gslb.hpplay.cn
127.0.0.1 rp.hpplay.cn
127.0.0.1 cdn.hpplay.com.cn
127.0.0.1 h5.hpplay.com.cn
127.0.0.1 adeng.hpplay.cn
127.0.0.1 conf.hpplay.cn
127.0.0.1 adcdn.hpplay.cn
127.0.0.1 g.dtv.cn.miaozhen.com
127.0.0.1 android.bugly.qq.com
127.0.0.1 alog.umeng.com
127.0.0.1 hotupgrade.hpplay.cn
127.0.0.1 pin.hpplay.cn
@@||ke.com^
```

### openwrt的几处设置

把openwrt的dns转发到adg所在服务器的端口

科学上网那边我没有特别设置

![](/wp-content/uploads/2022/12/Pasted-image-20221204225425-1024x748.png)
