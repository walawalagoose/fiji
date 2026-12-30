const refs=[
 [
  "Z. Zhou et al.",
  "2020",
  "Visual Abstraction of Geographical Point Data with Spatial Autocorrelations",
  "IEEE VAST, 60–71",
  "10.1109/VAST50239.2020.00011",
  "邻域",
  "一个深点周围也是深点吗？",
  "用 Z 序分组，再依据局部与相邻区域的属性关系挑选和替换代表点。Moran 散点图中，横轴是标准化属性，纵轴是邻域的加权属性。",
  "在工时数据的 10% 样本中，Z 序与该方法的 KDE 误差分别为 1.835 和 1.845，但空间关联类别保留率相差 5.82 个百分点。密度图几乎分不出这项差别。"
 ],
 [
  "F. Zheng et al.",
  "2021",
  "Visual Abstraction of Large-Scale Geographical Point Data with Credible Spatial Interpolation",
  "J. Vis. 24(6), 1303–1317",
  "10.1007/s12650-021-00777-9",
  "邻域",
  "删去一个点，还能估回它的值吗？",
  "把点对按距离分组，比较原集与样本的半方差曲线，用模拟退火替换样本，再检验 Kriging 插值。",
  "两个案例的插值结果改善，但随机抽样对均值和方差的保留更好。曲线反映分距离段的平均差异，具体到一个位置仍可能有较大误差。"
 ],
 [
  "Z. Zhou et al.",
  "2023",
  "A User-Driven Sampling Model for Large-Scale Geographical Point Data Visualization via Convolutional Neural Networks",
  "IEEE THMS 53(5)",
  "10.1109/THMS.2023.3296692",
  "读图任务",
  "两个人会留下同一组代表点吗？",
  "先用蓝噪声划分局部区域，让用户标注有代表性的点，再用卷积网络把选择偏好推广到其余区域。",
  "论文分别用 KDE 误差、属性分布准确率和动态时间规整距离检查结果。要复现某个人的偏好，评价时也得保留这个人的标注。"
 ],
 [
  "Z. Zhou et al.",
  "2024",
  "GeoVoronoi: A Voronoi Diagram Generation System for Large-Scale Geographical Point Data via Spatial Attribute Association",
  "IEEE Trans. Big Data, early access",
  "10.1109/TBDATA.2024.3495499",
  "地图表达",
  "点扩展为面后，颜色代表多大范围？",
  "利用属性关联和信息熵选择代表点，构造 Voronoi 分区，再通过替换代表点和调整颜色改善面形与属性表达。",
  "45 人的用户研究分别考察视觉表现与属性分布。稀疏区的一个点会占据很大的色块，展示时应当同时给出原始记录的位置。"
 ],
 [
  "J. Yuan et al.",
  "2021",
  "Evaluation of Sampling Methods for Scatterplots",
  "IEEE TVCG 27(2), 1720–1730",
  "10.1109/TVCG.2020.3030432",
  "读图任务",
  "怎样判断两张散点图像不像？",
  "用 8 组数据和 7 种方法，分别比较区域密度、类别密度、离群点与整体形状的感知效果。",
  "随机抽样在区域密度任务中更受偏好，蓝噪声在整体形状任务中更好。本文将这个分任务评价的做法用于地震点，同时加入可计算的深度误差。"
 ],
 [
  "A. Mayorga and M. Gleicher",
  "2013",
  "Splatterplots: Overcoming Overdraw in Scatter Plots",
  "IEEE TVCG 19(9), 1526–1538",
  "10.1109/TVCG.2013.65",
  "地图表达",
  "密集区域一定要逐点画出吗？",
  "密集区画出轮廓，稀疏区保留散点，随视野调整抽象程度。",
  "可快速读出簇的边界。需要追踪具体事件时，还应提供原始点查询。"
 ],
 [
  "H. Chen et al.",
  "2014",
  "Visual Abstraction and Exploration of Multi-class Scatterplots",
  "IEEE TVCG 20(12), 1683–1692",
  "10.1109/TVCG.2014.2346594",
  "抽样",
  "少数类别会被遮住吗？",
  "分层组织多类散点，用多类抽样减少遮挡。",
  "若把震源深度分组，同一格里可能同时有两组事件，只留一种颜色会漏掉另一组。"
 ],
 [
  "R. Hu et al.",
  "2020",
  "Data Sampling in Multi-view and Multi-class Scatterplots via Set Cover Optimization",
  "IEEE TVCG 26(1), 739–748",
  "10.1109/TVCG.2019.2934799",
  "抽样",
  "换一个视图还能用同一批点吗？",
  "用 Z 序生成多个分组，再用集合覆盖同时照顾各视图或类别。",
  "单幅地图上的分组只能约束一个视角。经度与深度剖面会产生新的分组。"
 ],
 [
  "X. Chen et al.",
  "2020",
  "A Recursive Subdivision Technique for Sampling Multi-class Scatterplots",
  "IEEE TVCG 26(1), 729–738",
  "10.1109/TVCG.2019.2934541",
  "抽样",
  "怎样兼顾相对密度与离群点？",
  "递归细分密度图，回溯合并叶节点后，在局部选择能体现类别和异常的点。",
  "若只追求占满更多网格，密集区的类别比例仍可能变化。"
 ],
 [
  "X. Chen et al.",
  "2022",
  "Pyramid-Based Scatterplots Sampling for Progressive and Streaming Data Visualization",
  "IEEE TVCG 28(1), 593–603",
  "10.1109/TVCG.2021.3114880",
  "抽样",
  "新数据到来时哪些点需要重选？",
  "密度金字塔在多个尺度指导抽样，仅更新密度图中出现可见变化的区域。",
  "除了单帧质量，连续浏览还要看已有点会不会频繁跳动。"
 ],
 [
  "M. Zahtila and M. Knura",
  "2022",
  "Visualizing Point Density on Geometry Objects: Application in an Urban Area Using Social Media VGI",
  "KN J. Cartogr. Geogr. Inf. 72, 187–200",
  "10.1007/s42489-022-00113-7",
  "地图表达",
  "应该按什么单元统计点数？",
  "将城市中的社交媒体点关联到最近的地理对象，再在对象上显示密度。",
  "单元取决于问题。海域中的地震缺少街道这类参照物，所以实验改用经纬网并改变格宽。"
 ],
 [
  "G. J. Quadri et al.",
  "2023",
  "Automatic Scatterplot Design Optimization for Clustering Identification",
  "IEEE TVCG 29(10), 4312–4327",
  "10.1109/TVCG.2022.3189883",
  "读图任务",
  "图上能看出几个簇？",
  "借助合并树识别簇，联合选择抽样算法、比例、点大小和不透明度。",
  "只要符号半径也随样本数改变，就很难分清差别来自哪一项。对照图固定同一视图内的点径。"
 ],
 [
  "M. Knura and J. Schiewe",
  "2024",
  "Preserving Spatial Patterns in Point Data: A Generalization Approach Using Agent-Based Modeling",
  "ISPRS Int. J. Geo-Inf. 13(12), 431",
  "10.3390/ijgi13120431",
  "邻域",
  "能否同时保留极值和聚集区？",
  "在地图综合中把空间簇和极值写成约束，借助多智能体模型协调。",
  "极值保留和区域比例可以分别检查。保留最深的一次地震也可能增加邻近浅震的估计误差。"
 ],
 [
  "H. Rave et al.",
  "2025",
  "De-Cluttering Scatterplots With Integral Images",
  "IEEE TVCG 31(4), 2114–2126",
  "10.1109/TVCG.2024.3381453",
  "地图表达",
  "能否把挤在一起的点拉开？",
  "借助积分图平滑变换可视空间，缓解不均匀分布带来的遮挡。",
  "在地图上移动点会影响读者对距离的判断，适合配合原坐标视图查看。"
 ],
 [
  "Z. Moumoulidou et al.",
  "2026",
  "Perception-Augmented Databases for Effective Visual Analytics",
  "arXiv:2504.20369v5",
  "10.48550/arXiv.2504.20369",
  "读图任务",
  "图上最惹人注意的部分还在吗？",
  "PAwS 将显著图与密度、覆盖结合，让抽样考虑观看时可能注意的区域。",
  "显著图描述视觉注意。要判断最显眼的区域能否代表周围深度，仍需回到事件本身。"
 ]
]
