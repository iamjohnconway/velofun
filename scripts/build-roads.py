"""
Builds public/roads.json (the street graph used for in-app routing) from
OpenMapTiles z14 vector tiles stored as <dir>/14/<x>/<y>.pbf.
Usage: python3 scripts/build-roads.py <tiles-dir> public/roads.json
Needs: pip install mapbox-vector-tile
"""
import mapbox_vector_tile, glob, gzip, math, json, collections, sys
ROAD = {'motorway','trunk','primary','secondary','tertiary','minor','service','track','path','unclassified','residential','living_street','pedestrian'}
def tile2lnglat(z,x,y):
    n=2**z; lng=x/n*360-180; lat=math.degrees(math.atan(math.sinh(math.pi*(1-2*y/n)))); return lng,lat
nodes={}; coords=[]; edges=collections.defaultdict(dict)
def nid(lng,lat):
    k=(round(lng,5),round(lat,5))
    if k not in nodes: nodes[k]=len(coords); coords.append(k)
    return nodes[k]
def dist(a,b):
    (x1,y1),(x2,y2)=coords[a],coords[b]
    dx=(x2-x1)*math.cos(math.radians((y1+y2)/2))*111320; dy=(y2-y1)*110540
    return math.hypot(dx,dy)
for f in glob.glob(sys.argv[1]+'/14/*/*'):
    x=int(f.split('/')[-2]); y=int(f.split('/')[-1].split('.')[0])
    b=open(f,'rb').read()
    if b[:2]==b'\x1f\x8b': b=gzip.decompress(b)
    t=mapbox_vector_tile.decode(b, default_options={'y_coord_down':True})
    L=t.get('transportation')
    if not L: continue
    ext=L.get('extent',4096)
    for ft in L['features']:
        c=ft['properties'].get('class','')
        if c.split('_')[0] not in ROAD or c.endswith('construction'): continue
        g=ft['geometry']; lines=[g['coordinates']] if g['type']=='LineString' else g['coordinates'] if g['type']=='MultiLineString' else []
        for line in lines:
            prev=None
            for px,py in line:
                lng,lat=tile2lnglat(14,x+px/ext,y+py/ext)
                n=nid(lng,lat)
                if prev is not None and prev!=n:
                    d=dist(prev,n); edges[prev][n]=d; edges[n][prev]=d
                prev=n
# stitch close nodes (tile seams) within 4m
grid=collections.defaultdict(list)
for i,(lng,lat) in enumerate(coords): grid[(int(lng*20000),int(lat*20000))].append(i)
stitched=0
for (gx,gy),lst in list(grid.items()):
    for dx in (-1,0,1):
        for dy in (-1,0,1):
            for j in grid.get((gx+dx,gy+dy),[]):
                for i in lst:
                    if i<j and j not in edges[i]:
                        d=dist(i,j)
                        if d<4: edges[i][j]=d; edges[j][i]=d; stitched+=1
# join dangling ends to the nearest other node within 15m (tile seams, T-junctions without a shared vertex)
deg1=[i for i in range(len(coords)) if len(edges.get(i,{}))==1]
grid2=collections.defaultdict(list)
for i,(lng,lat) in enumerate(coords):
    if i in edges: grid2[(int(lng*5000),int(lat*5000))].append(i)
joined=0
for i in deg1:
    lng,lat=coords[i]; gx,gy=int(lng*5000),int(lat*5000); best=None;bd=15
    nb=set(edges[i])
    for dx in (-1,0,1):
        for dy in (-1,0,1):
            for j in grid2.get((gx+dx,gy+dy),[]):
                if j==i or j in nb: continue
                d=dist(i,j)
                if d<bd: bd=d;best=j
    if best is not None: edges[i][best]=bd; edges[best][i]=bd; joined+=1
print('joined',joined)
# keep largest component
seen=[-1]*len(coords); comp=0; sizes=[]
for s in range(len(coords)):
    if seen[s]>=0 or s not in edges: continue
    st=[s]; seen[s]=comp; n=0
    while st:
        u=st.pop(); n+=1
        for v in edges[u]:
            if seen[v]<0: seen[v]=comp; st.append(v)
    sizes.append(n); comp+=1
big=max(range(comp),key=lambda c:sizes[c])
keep=[i for i in range(len(coords)) if seen[i]==big]
idx={o:k for k,o in enumerate(keep)}
out_c=[]; out_e=[]
for o in keep: out_c+= [round(coords[o][0]*1e5)-5200000, round(coords[o][1]*1e5)-3600000]
for o in keep:
    for v,d in edges[o].items():
        if v in idx and idx[v]>idx[o]: out_e+=[idx[o],idx[v]]
json.dump({'v':1,'ox':52.0,'oy':36.0,'c':out_c,'e':out_e},open(sys.argv[2],'w'),separators=(',',':'))
print(len(coords),'nodes', len(keep),'kept', len(out_e)//2,'edges', 'stitched',stitched, 'comps',comp, sorted(sizes)[-3:])
